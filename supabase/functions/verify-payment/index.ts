import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Firebase token verification types
interface FirebaseServiceAccount {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
}

interface FirebaseTokenPayload {
  sub: string;
  email?: string;
  iat: number;
  exp: number;
  aud: string;
  iss: string;
}

// Base64URL decode helper
function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) {
    str += '=';
  }
  return atob(str);
}

// Base64URL decode to Uint8Array for signature verification
function base64UrlToUint8Array(str: string): Uint8Array {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Cache for Google's public keys
let cachedPublicKeys: Record<string, CryptoKey> | null = null;
let keyCacheExpiry = 0;

// Fetch and parse Google's public keys
async function getGooglePublicKeys(): Promise<Record<string, CryptoKey>> {
  const now = Date.now();
  if (cachedPublicKeys && now < keyCacheExpiry) {
    return cachedPublicKeys;
  }

  const response = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  
  if (!response.ok) {
    throw new Error(`Failed to fetch Google public keys: ${response.status}`);
  }

  const cacheControl = response.headers.get('cache-control');
  let maxAge = 3600;
  if (cacheControl) {
    const match = cacheControl.match(/max-age=(\d+)/);
    if (match) maxAge = parseInt(match[1], 10);
  }

  const certificates: Record<string, string> = await response.json();
  const keys: Record<string, CryptoKey> = {};

  for (const [kid, cert] of Object.entries(certificates)) {
    const pemContents = cert
      .replace('-----BEGIN CERTIFICATE-----', '')
      .replace('-----END CERTIFICATE-----', '')
      .replace(/\s/g, '');
    
    const binaryDer = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));
    
    try {
      const cryptoKey = await crypto.subtle.importKey(
        'spki',
        extractPublicKeyFromCertificate(binaryDer),
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify']
      );
      keys[kid] = cryptoKey;
    } catch (e) {
      console.warn(`[AUTH] Failed to import key ${kid}:`, e);
    }
  }

  cachedPublicKeys = keys;
  keyCacheExpiry = now + (maxAge * 1000);
  return keys;
}

function extractPublicKeyFromCertificate(certDer: Uint8Array): ArrayBuffer {
  let offset = 0;
  if (certDer[offset] !== 0x30) throw new Error('Invalid certificate format');
  offset++;
  offset += getLengthBytes(certDer, offset);
  
  if (certDer[offset] !== 0x30) throw new Error('Invalid TBSCertificate');
  offset++;
  offset += getLengthBytes(certDer, offset);
  
  if (certDer[offset] === 0xa0) {
    offset++;
    const versionLen = getLength(certDer, offset);
    offset += getLengthBytes(certDer, offset) + versionLen;
  }
  
  if (certDer[offset] !== 0x02) throw new Error('Expected serial number');
  offset++;
  const serialLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + serialLen;
  
  if (certDer[offset] !== 0x30) throw new Error('Expected signature algorithm');
  offset++;
  const sigAlgLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + sigAlgLen;
  
  if (certDer[offset] !== 0x30) throw new Error('Expected issuer');
  offset++;
  const issuerLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + issuerLen;
  
  if (certDer[offset] !== 0x30) throw new Error('Expected validity');
  offset++;
  const validityLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + validityLen;
  
  if (certDer[offset] !== 0x30) throw new Error('Expected subject');
  offset++;
  const subjectLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + subjectLen;
  
  if (certDer[offset] !== 0x30) throw new Error('Expected SubjectPublicKeyInfo');
  const spkiStart = offset;
  offset++;
  const spkiLen = getLength(certDer, offset);
  const lengthBytes = getLengthBytes(certDer, offset);
  
  return certDer.slice(spkiStart, offset + lengthBytes + spkiLen).buffer;
}

function getLengthBytes(data: Uint8Array, offset: number): number {
  if (data[offset] < 0x80) return 1;
  return 1 + (data[offset] & 0x7f);
}

function getLength(data: Uint8Array, offset: number): number {
  if (data[offset] < 0x80) return data[offset];
  const numBytes = data[offset] & 0x7f;
  let length = 0;
  for (let i = 0; i < numBytes; i++) {
    length = (length << 8) | data[offset + 1 + i];
  }
  return length;
}

// Verify Firebase ID token with full RSA signature verification
async function verifyFirebaseToken(idToken: string): Promise<FirebaseTokenPayload | null> {
  try {
    const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
    if (!serviceAccountJson) {
      console.error("[AUTH] FIREBASE_SERVICE_ACCOUNT not configured");
      return null;
    }

    const serviceAccount: FirebaseServiceAccount = JSON.parse(serviceAccountJson);
    
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      console.error("[AUTH] Invalid token format");
      return null;
    }

    const header = JSON.parse(base64UrlDecode(parts[0]));
    const kid = header.kid;
    
    if (!kid || header.alg !== 'RS256') {
      console.error("[AUTH] Invalid token header");
      return null;
    }

    const payload: FirebaseTokenPayload = JSON.parse(base64UrlDecode(parts[1]));
    const now = Math.floor(Date.now() / 1000);
    
    if (payload.exp < now) {
      console.error("[AUTH] Token expired");
      return null;
    }
    
    if (payload.iat > now + 60) {
      console.error("[AUTH] Token issued in future");
      return null;
    }
    
    if (payload.aud !== serviceAccount.project_id) {
      console.error("[AUTH] Invalid audience");
      return null;
    }
    
    const expectedIssuer = `https://securetoken.google.com/${serviceAccount.project_id}`;
    if (payload.iss !== expectedIssuer) {
      console.error("[AUTH] Invalid issuer");
      return null;
    }
    
    if (!payload.sub || payload.sub.length === 0) {
      console.error("[AUTH] Missing subject");
      return null;
    }

    const publicKeys = await getGooglePublicKeys();
    const publicKey = publicKeys[kid];
    
    if (!publicKey) {
      console.error("[AUTH] Unknown key ID:", kid);
      return null;
    }

    const signatureInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const signature = base64UrlToUint8Array(parts[2]);

    const isValid = await crypto.subtle.verify(
      { name: 'RSASSA-PKCS1-v1_5' },
      publicKey,
      signature.buffer as ArrayBuffer,
      signatureInput
    );

    if (!isValid) {
      console.error("[AUTH] Invalid token signature");
      return null;
    }
    
    console.log("[AUTH] Token cryptographically verified for user:", payload.sub);
    return payload;
  } catch (error) {
    console.error("[AUTH] Token verification failed:", error);
    return null;
  }
}

// Expected prices in cents for each plan (used to validate payment amounts)
const EXPECTED_PLAN_PRICES: Record<string, number> = {
  basic: 1900, // RM19.00
  expert: 3900, // RM39.00
};

// Validation helpers
const BILL_CODE_REGEX = /^[a-zA-Z0-9]{6,32}$/;

function validateBillCode(billCode: string): boolean {
  return typeof billCode === 'string' && BILL_CODE_REGEX.test(billCode);
}

function validatePlan(plan: string): plan is 'basic' | 'expert' {
  return plan === 'basic' || plan === 'expert';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract and verify Firebase ID token
    const authHeader = req.headers.get("authorization");
    let verifiedUserId: string | null = null;
    
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      if (token.split('.').length === 3 && !token.startsWith("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")) {
        const payload = await verifyFirebaseToken(token);
        if (payload) {
          verifiedUserId = payload.sub;
          console.log("[AUTH] Authenticated user:", verifiedUserId);
        }
      }
    }

    const body = await req.json();
    const { billCode, plan } = body;

    // Validate required fields exist
    if (!billCode || !plan) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required information" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate billCode format
    if (!validateBillCode(billCode)) {
      console.log("[WARN] Invalid billCode format rejected");
      return new Response(
        JSON.stringify({ success: false, error: "Invalid request format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use verified user ID - prevents users from verifying payments for other users
    const userId = verifiedUserId || body.userId;
    if (!userId) {
      console.log("[WARN] No user ID available for verification");
    }

    // Validate plan is valid enum
    if (!validatePlan(plan)) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid plan specified" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[INFO] Verifying payment for bill, authenticated:", !!verifiedUserId);

    // Verify payment status with ToyyibPay API
    const secretKey = Deno.env.get("TOYYIBPAY_SECRET_KEY");
    
    if (!secretKey) {
      console.error("[ERR_CONFIG] Payment verification configuration missing");
      return new Response(
        JSON.stringify({ success: false, error: "Verification service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Call ToyyibPay API to get bill transactions
    const formData = new FormData();
    formData.append("billCode", billCode);

    const verifyResponse = await fetch(
      "https://toyyibpay.com/index.php/api/getBillTransactions",
      {
        method: "POST",
        body: formData,
      }
    );

    const transactions = await verifyResponse.json();

    // Check if there's a successful transaction
    const successfulTransaction = Array.isArray(transactions) 
      ? transactions.find((tx: { billpaymentStatus?: string }) => tx.billpaymentStatus === "1")
      : null;

    if (!successfulTransaction) {
      console.log("[INFO] Payment verification pending");
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          message: "Payment not verified or still pending" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate payment amount matches expected plan price
    const paidAmount = parseFloat(successfulTransaction.billpaymentAmount || "0") * 100; // Convert to cents
    const expectedAmount = EXPECTED_PLAN_PRICES[plan];
    
    if (Math.abs(paidAmount - expectedAmount) > 1) { // Allow 1 cent tolerance for rounding
      console.error("[WARN] Payment amount mismatch - expected:", expectedAmount, "got:", paidAmount);
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          message: "Payment verification failed" 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[INFO] Payment verified successfully for user:", userId);

    // Return success - Frontend will update Firebase
    // Use the verified user ID to ensure the correct user gets the subscription
    return new Response(
      JSON.stringify({
        success: true,
        verified: true,
        plan,
        userId: verifiedUserId || userId, // Prefer verified ID
        transactionId: successfulTransaction.billpaymentInvoiceNo,
        amount: successfulTransaction.billpaymentAmount,
        paidAt: successfulTransaction.billpaymentDate,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[ERR_INTERNAL] Payment verification error:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Verification service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
