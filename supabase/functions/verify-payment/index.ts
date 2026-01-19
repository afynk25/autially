import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Static bill codes mapped to plans
// NOTE: 'basic' is deprecated but kept for existing subscribers
function getStaticBillMapping(): Record<string, 'basic' | 'expert' | 'expert_plus'> {
  const basicBillCode = Deno.env.get("TOYYIBPAY_BASIC_BILL_CODE");
  const expertBillCode = Deno.env.get("TOYYIBPAY_EXPERT_BILL_CODE");
  const expertPlusBillCode = Deno.env.get("TOYYIBPAY_EXPERT_PLUS_BILL_CODE");
  
  const mapping: Record<string, 'basic' | 'expert' | 'expert_plus'> = {};
  
  if (basicBillCode) {
    mapping[basicBillCode.toLowerCase()] = 'basic';
  }
  if (expertBillCode) {
    mapping[expertBillCode.toLowerCase()] = 'expert';
  }
  if (expertPlusBillCode) {
    mapping[expertPlusBillCode.toLowerCase()] = 'expert_plus';
  }
  
  return mapping;
}

// Expected prices in cents for each plan
const EXPECTED_PLAN_PRICES: Record<string, number> = {
  basic: 1900,       // RM19.00
  expert: 3900,      // RM39.00
  expert_plus: 6900, // RM69.00
};

const PLAN_CREDITS: Record<string, number> = {
  basic: 20,
  expert: 999,
  expert_plus: 999,
};

// Firebase types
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

// Base64URL helpers
function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return atob(str);
}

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

// Verify Firebase ID token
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

async function getFirebaseAccessToken(serviceAccount: {
  client_email: string;
  private_key: string;
}): Promise<string | null> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const expiry = now + 3600;

    const header = { alg: "RS256", typ: "JWT" };
    const claims = {
      iss: serviceAccount.client_email,
      sub: serviceAccount.client_email,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: expiry,
      scope: "https://www.googleapis.com/auth/datastore",
    };

    const encodedHeader = btoa(JSON.stringify(header))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const encodedClaims = btoa(JSON.stringify(claims))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    const signatureInput = `${encodedHeader}.${encodedClaims}`;

    const pemContents = serviceAccount.private_key
      .replace('-----BEGIN PRIVATE KEY-----', '')
      .replace('-----END PRIVATE KEY-----', '')
      .replace(/\s/g, '');
    
    const binaryDer = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));

    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      binaryDer,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signatureBuffer = await crypto.subtle.sign(
      { name: 'RSASSA-PKCS1-v1_5' },
      cryptoKey,
      new TextEncoder().encode(signatureInput)
    );

    const signature = btoa(String.fromCharCode(...new Uint8Array(signatureBuffer)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    const jwt = `${signatureInput}.${signature}`;

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("[VERIFY] Token exchange failed:", errorText);
      return null;
    }

    const tokenData = await tokenResponse.json();
    return tokenData.access_token;
  } catch (error) {
    console.error("[VERIFY] Error getting access token:", error);
    return null;
  }
}

// Get pending payment for user
async function getPendingPayment(
  userId: string,
  projectId: string,
  accessToken: string
): Promise<{ plan: 'basic' | 'expert' | 'expert_plus'; billCode: string; status: string } | null> {
  try {
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pending_payments/${userId}`;

    const response = await fetch(firestoreUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.log("[VERIFY] No pending payment found for user:", userId);
        return null;
      }
      const errorText = await response.text();
      console.error("[VERIFY] Failed to get pending payment:", response.status, errorText);
      return null;
    }

    const doc = await response.json();
    const fields = doc.fields;
    
    const plan = fields?.plan?.stringValue as 'basic' | 'expert' | 'expert_plus';
    const billCode = fields?.billCode?.stringValue;
    const status = fields?.status?.stringValue || "pending";
    
    if (plan && billCode) {
      return { plan, billCode, status };
    }
    
    return null;
  } catch (error) {
    console.error("[VERIFY] Error getting pending payment:", error);
    return null;
  }
}

// Mark pending payment as completed
async function markPaymentCompleted(
  userId: string,
  projectId: string,
  accessToken: string,
  transactionId: string
): Promise<boolean> {
  try {
    const now = new Date().toISOString();
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pending_payments/${userId}?updateMask.fieldPaths=status&updateMask.fieldPaths=completedAt&updateMask.fieldPaths=transactionId&updateMask.fieldPaths=updatedAt`;

    const updateData = {
      fields: {
        status: { stringValue: "completed" },
        completedAt: { timestampValue: now },
        transactionId: { stringValue: transactionId },
        updatedAt: { timestampValue: now },
      }
    };

    const response = await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    return response.ok;
  } catch (error) {
    console.error("[VERIFY] Error marking payment completed:", error);
    return false;
  }
}

// Update Firestore profile
async function updateFirestoreProfile(
  userId: string, 
  plan: 'basic' | 'expert' | 'expert_plus',
  transactionId: string,
  projectId: string,
  accessToken: string
): Promise<boolean> {
  try {
    const now = new Date();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const maxCredits = PLAN_CREDITS[plan];

    const updateData = {
      fields: {
        subscription: { stringValue: plan },
        subscriptionStartDate: { timestampValue: now.toISOString() },
        subscriptionEndDate: { timestampValue: endDate.toISOString() },
        dailyCredits: { integerValue: maxCredits.toString() },
        maxDailyCredits: { integerValue: maxCredits.toString() },
        lastCreditReset: { timestampValue: now.toISOString() },
        lastPaymentTransactionId: { stringValue: transactionId },
        lastPaymentDate: { timestampValue: now.toISOString() },
        updatedAt: { timestampValue: now.toISOString() },
      }
    };

    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/profiles/${userId}?updateMask.fieldPaths=subscription&updateMask.fieldPaths=subscriptionStartDate&updateMask.fieldPaths=subscriptionEndDate&updateMask.fieldPaths=dailyCredits&updateMask.fieldPaths=maxDailyCredits&updateMask.fieldPaths=lastCreditReset&updateMask.fieldPaths=lastPaymentTransactionId&updateMask.fieldPaths=lastPaymentDate&updateMask.fieldPaths=updatedAt`;

    const response = await fetch(firestoreUrl, {
      method: "PATCH",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[VERIFY] Firestore update failed:", response.status, errorText);
      return false;
    }

    console.log(`[VERIFY] SUCCESS: Profile updated for user ${userId} to plan ${plan}`);
    return true;
  } catch (error) {
    console.error("[VERIFY] Error updating Firestore:", error);
    return false;
  }
}

// Validation helpers
const BILL_CODE_REGEX = /^[a-zA-Z0-9]{6,32}$/;

function validateBillCode(billCode: string): boolean {
  return typeof billCode === 'string' && BILL_CODE_REGEX.test(billCode);
}

function validatePlan(plan: string): plan is 'basic' | 'expert' | 'expert_plus' {
  return plan === 'basic' || plan === 'expert' || plan === 'expert_plus';
}

serve(async (req) => {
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
          console.log("[VERIFY] Authenticated user:", verifiedUserId);
        }
      }
    }

    const body = await req.json();
    const { billCode, plan } = body;

    const userId = verifiedUserId || body.userId;
    if (!userId) {
      return new Response(
        JSON.stringify({ success: false, error: "User authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get Firebase service account
    const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
    if (!serviceAccountJson) {
      console.error("[VERIFY] FIREBASE_SERVICE_ACCOUNT not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Server configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const serviceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;

    // Get access token
    const accessToken = await getFirebaseAccessToken(serviceAccount);
    if (!accessToken) {
      console.error("[VERIFY] Failed to get Firebase access token");
      return new Response(
        JSON.stringify({ success: false, error: "Authentication error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // STEP 1: Check for pending payment record (created by get-payment-url)
    const pendingPayment = await getPendingPayment(userId, projectId, accessToken);
    
  let effectiveBillCode = billCode;
  let determinedPlan: 'basic' | 'expert' | 'expert_plus' | null = null;

    if (pendingPayment) {
      console.log(`[VERIFY] Found pending payment: plan=${pendingPayment.plan}, billCode=${pendingPayment.billCode}, status=${pendingPayment.status}`);
      
      // If already completed, check if it was this user's payment
      if (pendingPayment.status === "completed") {
        console.log("[VERIFY] Payment already completed for this user");
        return new Response(
          JSON.stringify({
            success: true,
            verified: true,
            activated: true,
            plan: pendingPayment.plan,
            userId,
            message: "Subscription already active"
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      effectiveBillCode = pendingPayment.billCode;
      determinedPlan = pendingPayment.plan;
    } else {
      // No pending payment - try to use provided billCode and plan
      if (!billCode) {
        console.log("[VERIFY] No pending payment and no billCode provided");
        return new Response(
          JSON.stringify({ 
            success: false, 
            verified: false,
            message: "No payment record found" 
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (!validateBillCode(billCode)) {
        console.log("[WARN] Invalid billCode format rejected");
        return new Response(
          JSON.stringify({ success: false, error: "Invalid request format" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Determine plan from static bill mapping
      const staticBillMapping = getStaticBillMapping();
      determinedPlan = staticBillMapping[billCode.toLowerCase()] || null;
      
      // Fallback to provided plan if valid
      if (!determinedPlan && plan && validatePlan(plan)) {
        determinedPlan = plan;
      }
    }

    if (!determinedPlan) {
      return new Response(
        JSON.stringify({ success: false, error: "Could not determine plan" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`[VERIFY] Verifying payment for billCode=${effectiveBillCode}, plan=${determinedPlan}, user=${userId}`);

    // STEP 2: Call ToyyibPay API to verify payment
    const formData = new FormData();
    formData.append("billCode", effectiveBillCode);

    const verifyResponse = await fetch(
      "https://toyyibpay.com/index.php/api/getBillTransactions",
      { method: "POST", body: formData }
    );

    const transactions = await verifyResponse.json();
    console.log("[VERIFY] ToyyibPay transactions:", JSON.stringify(transactions));

    // Find successful transaction
    const successfulTransaction = Array.isArray(transactions) 
      ? transactions.find((tx: { billpaymentStatus?: string }) => tx.billpaymentStatus === "1")
      : null;

    if (!successfulTransaction) {
      console.log("[VERIFY] No successful payment found yet");
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          pending: true,
          message: "Payment not verified or still processing" 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate payment amount
    const paidAmount = parseFloat(successfulTransaction.billpaymentAmount || "0") * 100;
    const expectedAmount = EXPECTED_PLAN_PRICES[determinedPlan];
    
    if (Math.abs(paidAmount - expectedAmount) > 1) {
      console.error("[VERIFY] Payment amount mismatch - expected:", expectedAmount, "got:", paidAmount);
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: false,
          message: "Payment amount does not match plan" 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const transactionId = successfulTransaction.billpaymentInvoiceNo || effectiveBillCode;
    console.log("[VERIFY] Payment verified, updating profile...");

    // STEP 3: Update Firestore profile (IDEMPOTENT)
    const updateSuccess = await updateFirestoreProfile(
      userId, 
      determinedPlan, 
      transactionId,
      projectId,
      accessToken
    );

    if (!updateSuccess) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          verified: true,
          message: "Payment verified but profile update failed" 
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // STEP 4: Mark pending payment as completed
    if (pendingPayment) {
      await markPaymentCompleted(userId, projectId, accessToken, transactionId);
    }

    return new Response(
      JSON.stringify({
        success: true,
        verified: true,
        activated: true,
        plan: determinedPlan,
        userId,
        transactionId,
        amount: successfulTransaction.billpaymentAmount,
        paidAt: successfulTransaction.billpaymentDate,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[VERIFY] Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Verification service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
