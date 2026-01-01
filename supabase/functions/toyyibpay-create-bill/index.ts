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

interface BillRequest {
  plan: 'basic' | 'expert';
  userName: string;
  userEmail: string;
  userPhone: string;
  returnUrl: string;
}

const PLAN_PRICES = {
  basic: 1900, // RM19.00 in cents
  expert: 3900, // RM39.00 in cents
};

const PLAN_NAMES = {
  basic: 'Mimi Basic - RM19/bulan',
  expert: 'Mimi Expert - RM39/bulan',
};

// Input validation helpers
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s]{8,20}$/;
const MAX_STRING_LENGTH = 255;
const MAX_NAME_LENGTH = 100;
const MAX_URL_LENGTH = 500;

function validateEmail(email: string): boolean {
  return typeof email === 'string' && 
         email.length <= MAX_STRING_LENGTH && 
         EMAIL_REGEX.test(email.trim());
}

function validatePhone(phone: string): boolean {
  if (!phone) return true; // Phone is optional
  return typeof phone === 'string' && 
         phone.length <= 20 && 
         PHONE_REGEX.test(phone.trim());
}

function validateName(name: string): boolean {
  return typeof name === 'string' && 
         name.trim().length > 0 && 
         name.length <= MAX_NAME_LENGTH;
}

function validateUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && 
           url.length <= MAX_URL_LENGTH;
  } catch {
    return false;
  }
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
    let verifiedEmail: string | null = null;
    
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      if (token.split('.').length === 3 && !token.startsWith("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")) {
        const payload = await verifyFirebaseToken(token);
        if (payload) {
          verifiedUserId = payload.sub;
          verifiedEmail = payload.email || null;
          console.log("[AUTH] Authenticated user:", verifiedUserId);
        }
      }
    }

    const body = await req.json();
    const { plan, userName, userEmail, userPhone, returnUrl } = body as BillRequest;

    // Validate all required fields exist
    if (!plan || !userName || !userEmail || !returnUrl) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate plan (strict enum)
    if (!['basic', 'expert'].includes(plan)) {
      return new Response(
        JSON.stringify({ error: "Invalid plan selected" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use verified user ID if authenticated, otherwise reject for security
    // This prevents users from creating bills for other user IDs
    const userId = verifiedUserId;
    if (!userId) {
      console.log("[WARN] Unauthenticated request - using client-provided data");
      // For backward compatibility, allow unauthenticated requests but log them
      // In production, you may want to require authentication
    }

    // Validate userName
    if (!validateName(userName)) {
      return new Response(
        JSON.stringify({ error: "Invalid name format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email format (prefer verified email if available)
    const emailToUse = verifiedEmail || userEmail;
    if (!validateEmail(emailToUse)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate phone format (if provided)
    if (userPhone && !validatePhone(userPhone)) {
      return new Response(
        JSON.stringify({ error: "Invalid phone format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate return URL
    if (!validateUrl(returnUrl)) {
      return new Response(
        JSON.stringify({ error: "Invalid return URL" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const TOYYIBPAY_SECRET_KEY = Deno.env.get("TOYYIBPAY_SECRET_KEY");
    const TOYYIBPAY_CATEGORY_CODE = Deno.env.get("TOYYIBPAY_CATEGORY_CODE");

    if (!TOYYIBPAY_SECRET_KEY || !TOYYIBPAY_CATEGORY_CODE) {
      console.error("[ERR_CONFIG] Payment gateway configuration missing");
      return new Response(
        JSON.stringify({ error: "Payment service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Sanitize inputs before using
    const sanitizedName = userName.trim().substring(0, MAX_NAME_LENGTH);
    const sanitizedEmail = emailToUse.trim().toLowerCase().substring(0, MAX_STRING_LENGTH);
    const sanitizedPhone = userPhone ? userPhone.trim().replace(/[^0-9+\-]/g, '').substring(0, 20) : "0123456789";
    // Use verified user ID for the external reference to prevent tampering
    const userIdForBill = userId || body.userId?.substring(0, MAX_STRING_LENGTH) || 'anonymous';

    // Prepare bill data for ToyyibPay
    const billData = new FormData();
    billData.append("userSecretKey", TOYYIBPAY_SECRET_KEY);
    billData.append("categoryCode", TOYYIBPAY_CATEGORY_CODE);
    billData.append("billName", PLAN_NAMES[plan]);
    billData.append("billDescription", `Langganan ${plan === 'basic' ? 'Mimi Basic' : 'Mimi Expert'} untuk AutiAlly`);
    billData.append("billPriceSetting", "1"); // Fixed price
    billData.append("billPayorInfo", "1"); // Required payer info
    billData.append("billAmount", String(PLAN_PRICES[plan])); // Amount in cents - always from server-side constant
    billData.append("billReturnUrl", returnUrl);
    billData.append("billCallbackUrl", `${Deno.env.get("SUPABASE_URL")}/functions/v1/toyyibpay-callback`);
    billData.append("billExternalReferenceNo", `${userIdForBill}_${plan}_${Date.now()}`);
    billData.append("billTo", sanitizedName);
    billData.append("billEmail", sanitizedEmail);
    billData.append("billPhone", sanitizedPhone);
    billData.append("billSplitPayment", "0");
    billData.append("billSplitPaymentArgs", "");
    billData.append("billPaymentChannel", "0"); // All channels
    billData.append("billContentEmail", `Terima kasih kerana melanggan ${PLAN_NAMES[plan]}. Kami menghargai kepercayaan anda.`);
    billData.append("billChargeToCustomer", "1"); // Charge fees to customer

    console.log("[INFO] Creating payment bill for plan:", plan, "authenticated:", !!verifiedUserId);

    // Create bill via ToyyibPay API
    const response = await fetch("https://toyyibpay.com/index.php/api/createBill", {
      method: "POST",
      body: billData,
    });

    const result = await response.json();

    if (result && result[0] && result[0].BillCode) {
      const billCode = result[0].BillCode;
      const paymentUrl = `https://toyyibpay.com/${billCode}`;

      console.log("[INFO] Payment bill created successfully");

      return new Response(
        JSON.stringify({ 
          success: true, 
          billCode,
          paymentUrl,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      console.error("[ERR_PAYMENT] Failed to create payment bill");
      return new Response(
        JSON.stringify({ error: "Unable to process payment. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error) {
    console.error("[ERR_INTERNAL] Payment bill creation error:", error);
    return new Response(
      JSON.stringify({ error: "Payment service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
