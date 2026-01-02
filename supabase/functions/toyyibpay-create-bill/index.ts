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
  name?: string;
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
    
    console.log("[AUTH] Token verified for user:", payload.sub);
    return payload;
  } catch (error) {
    console.error("[AUTH] Token verification failed:", error);
    return null;
  }
}

interface BillRequest {
  plan: 'basic' | 'expert';
  returnUrl: string;
}

const PLAN_PRICES = {
  basic: 1900, // RM19.00 in cents
  expert: 3900, // RM39.00 in cents
};

const PLAN_NAMES = {
  basic: 'Mimi Basic - 30 Hari',
  expert: 'Mimi Expert - 30 Hari',
};

// ToyyibPay API URLs - use sandbox for testing
const TOYYIBPAY_SANDBOX = Deno.env.get("TOYYIBPAY_SANDBOX") === "true";
const TOYYIBPAY_API_URL = TOYYIBPAY_SANDBOX 
  ? "https://dev.toyyibpay.com/index.php/api/createBill"
  : "https://toyyibpay.com/index.php/api/createBill";
const TOYYIBPAY_PAYMENT_URL = TOYYIBPAY_SANDBOX 
  ? "https://dev.toyyibpay.com"
  : "https://toyyibpay.com";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [CREATE-BILL] Request received`);

  try {
    // WAJIB: Extract and verify Firebase ID token
    const authHeader = req.headers.get("authorization");
    
    if (!authHeader?.startsWith("Bearer ")) {
      console.log("[CREATE-BILL] ERROR: No authorization header");
      return new Response(
        JSON.stringify({ error: "Sila log masuk untuk meneruskan pembayaran" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const token = authHeader.substring(7);
    const payload = await verifyFirebaseToken(token);
    
    if (!payload) {
      console.log("[CREATE-BILL] ERROR: Invalid or expired token");
      return new Response(
        JSON.stringify({ error: "Sesi tamat tempoh. Sila log masuk semula." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // WAJIB: User mesti ada email
    if (!payload.email) {
      console.log("[CREATE-BILL] ERROR: User has no email");
      return new Response(
        JSON.stringify({ error: "Akaun anda tiada email. Sila kemaskini profil." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = payload.sub;
    const userEmail = payload.email;
    const userName = payload.name || payload.email;

    console.log(`[CREATE-BILL] Authenticated user: ${userId}, email: ${userEmail}`);

    const body = await req.json();
    const { plan, returnUrl } = body as BillRequest;

    // Validate plan
    if (!plan || !['basic', 'expert'].includes(plan)) {
      console.log("[CREATE-BILL] ERROR: Invalid plan:", plan);
      return new Response(
        JSON.stringify({ error: "Pelan tidak sah" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate return URL
    if (!returnUrl) {
      console.log("[CREATE-BILL] ERROR: Missing return URL");
      return new Response(
        JSON.stringify({ error: "URL kembali tidak sah" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const TOYYIBPAY_SECRET_KEY = Deno.env.get("TOYYIBPAY_SECRET_KEY");
    const TOYYIBPAY_CATEGORY_CODE = Deno.env.get("TOYYIBPAY_CATEGORY_CODE");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");

    if (!TOYYIBPAY_SECRET_KEY || !TOYYIBPAY_CATEGORY_CODE) {
      console.error("[CREATE-BILL] ERROR: Payment gateway not configured");
      return new Response(
        JSON.stringify({ error: "Sistem pembayaran tidak tersedia buat sementara" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // PENTING: reference_no = userId untuk callback boleh identify user
    // billExternalReferenceNo format: userId_plan_timestamp
    const externalRef = `${userId}_${plan}_${Date.now()}`;

    // Prepare bill data for ToyyibPay
    const billData = new FormData();
    billData.append("userSecretKey", TOYYIBPAY_SECRET_KEY);
    billData.append("categoryCode", TOYYIBPAY_CATEGORY_CODE);
    billData.append("billName", PLAN_NAMES[plan]);
    billData.append("billDescription", `Langganan ${PLAN_NAMES[plan]} untuk AutiAlly`);
    billData.append("billPriceSetting", "1"); // Fixed price - user cannot change
    billData.append("billPayorInfo", "0"); // Do not ask for payer info - use user's email
    billData.append("billAmount", String(PLAN_PRICES[plan])); // Amount in cents
    billData.append("billReturnUrl", returnUrl);
    billData.append("billCallbackUrl", `${SUPABASE_URL}/functions/v1/toyyibpay-callback`);
    billData.append("billExternalReferenceNo", externalRef);
    // WAJIB: Guna email dari auth - user tidak boleh ubah
    billData.append("billTo", userName);
    billData.append("billEmail", userEmail);
    billData.append("billPhone", ""); // Optional
    billData.append("billSplitPayment", "0");
    billData.append("billSplitPaymentArgs", "");
    billData.append("billPaymentChannel", "0"); // All channels (FPX)
    billData.append("billContentEmail", `Terima kasih kerana melanggan ${PLAN_NAMES[plan]}! Akaun anda akan diaktifkan secara automatik selepas pembayaran berjaya.`);
    billData.append("billChargeToCustomer", "1"); // FPX fee charged to customer
    billData.append("billExpiryDays", "1"); // Bill expires in 1 day

    console.log(`[CREATE-BILL] Creating bill: plan=${plan}, amount=${PLAN_PRICES[plan]}, ref=${externalRef}, sandbox=${TOYYIBPAY_SANDBOX}`);

    // Create bill via ToyyibPay API
    const response = await fetch(TOYYIBPAY_API_URL, {
      method: "POST",
      body: billData,
    });

    const result = await response.json();
    console.log("[CREATE-BILL] ToyyibPay response:", JSON.stringify(result));

    if (result && result[0] && result[0].BillCode) {
      const billCode = result[0].BillCode;
      const paymentUrl = `${TOYYIBPAY_PAYMENT_URL}/${billCode}`;

      console.log(`[CREATE-BILL] SUCCESS: Bill created - billCode=${billCode}, user=${userId}`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          billCode,
          paymentUrl,
          plan,
          externalRef,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      console.error("[CREATE-BILL] ERROR: Failed to create bill:", JSON.stringify(result));
      return new Response(
        JSON.stringify({ error: "Gagal membuat bil pembayaran. Sila cuba lagi." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error) {
    console.error("[CREATE-BILL] ERROR:", error);
    return new Response(
      JSON.stringify({ error: "Sistem pembayaran tidak tersedia buat sementara" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
