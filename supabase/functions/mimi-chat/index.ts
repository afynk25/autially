import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Plans that have unlimited access (no credit limits)
// Add any future unlimited plans here - must match frontend logic in src/lib/subscription.ts
const UNLIMITED_PLANS = ['expert', 'expert_plus', 'unlimited', 'pro'];

/**
 * Check if a subscription plan has unlimited access
 * This bypasses all credit logic
 */
function isUnlimitedPlan(plan: string | undefined | null): boolean {
  if (!plan) return false;
  const normalizedPlan = plan.toLowerCase();
  return UNLIMITED_PLANS.some(p => normalizedPlan.includes(p));
}

/**
 * Check if plan is Expert Plus (has advanced features)
 */
function isExpertPlusPlan(plan: string | undefined | null): boolean {
  if (!plan) return false;
  const normalizedPlan = plan.toLowerCase();
  return normalizedPlan.includes('expert_plus') || normalizedPlan.includes('expertplus');
}

// Firebase Admin SDK initialization for token verification
interface FirebaseServiceAccount {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
}

interface FirebaseTokenPayload {
  sub: string; // User ID
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  iat: number;
  exp: number;
  aud: string;
  iss: string;
}

// Base64URL decode helper
function base64UrlDecode(str: string): string {
  // Replace URL-safe characters
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  // Pad with '='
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

// Cache for Google's public keys (cached for 1 hour)
let cachedPublicKeys: Record<string, CryptoKey> | null = null;
let keyCacheExpiry = 0;

// Fetch and parse Google's public keys for Firebase token verification
async function getGooglePublicKeys(): Promise<Record<string, CryptoKey>> {
  const now = Date.now();
  
  // Return cached keys if still valid
  if (cachedPublicKeys && now < keyCacheExpiry) {
    return cachedPublicKeys;
  }

  console.log("[AUTH] Fetching Google public keys...");
  
  const response = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  
  if (!response.ok) {
    throw new Error(`Failed to fetch Google public keys: ${response.status}`);
  }

  // Parse cache control header to determine cache duration
  const cacheControl = response.headers.get('cache-control');
  let maxAge = 3600; // Default 1 hour
  if (cacheControl) {
    const match = cacheControl.match(/max-age=(\d+)/);
    if (match) {
      maxAge = parseInt(match[1], 10);
    }
  }

  const certificates: Record<string, string> = await response.json();
  const keys: Record<string, CryptoKey> = {};

  for (const [kid, cert] of Object.entries(certificates)) {
    // Extract the public key from the X.509 certificate
    const pemContents = cert
      .replace('-----BEGIN CERTIFICATE-----', '')
      .replace('-----END CERTIFICATE-----', '')
      .replace(/\s/g, '');
    
    const binaryDer = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));
    
    try {
      // Import the certificate as a public key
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

  // Cache the keys
  cachedPublicKeys = keys;
  keyCacheExpiry = now + (maxAge * 1000);

  console.log("[AUTH] Loaded", Object.keys(keys).length, "public keys");
  return keys;
}

// Extract SPKI public key from X.509 certificate DER format
function extractPublicKeyFromCertificate(certDer: Uint8Array): ArrayBuffer {
  // This is a simplified extraction - X.509 certificates have the SubjectPublicKeyInfo
  // at a specific location. For Firebase tokens, we can use a more direct approach.
  
  // Find the SubjectPublicKeyInfo sequence (starts with 0x30)
  // In X.509 v3 certificates, it's typically after the issuer and validity fields
  
  let offset = 0;
  
  // Skip the outer SEQUENCE
  if (certDer[offset] !== 0x30) throw new Error('Invalid certificate format');
  offset++;
  offset += getLengthBytes(certDer, offset);
  
  // Skip the TBSCertificate SEQUENCE tag and length
  if (certDer[offset] !== 0x30) throw new Error('Invalid TBSCertificate');
  offset++;
  const tbsLength = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset);
  
  // Skip version (if present - context-specific [0])
  if (certDer[offset] === 0xa0) {
    offset++;
    const versionLen = getLength(certDer, offset);
    offset += getLengthBytes(certDer, offset) + versionLen;
  }
  
  // Skip serialNumber (INTEGER)
  if (certDer[offset] !== 0x02) throw new Error('Expected serial number');
  offset++;
  const serialLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + serialLen;
  
  // Skip signature algorithm (SEQUENCE)
  if (certDer[offset] !== 0x30) throw new Error('Expected signature algorithm');
  offset++;
  const sigAlgLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + sigAlgLen;
  
  // Skip issuer (SEQUENCE)
  if (certDer[offset] !== 0x30) throw new Error('Expected issuer');
  offset++;
  const issuerLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + issuerLen;
  
  // Skip validity (SEQUENCE)
  if (certDer[offset] !== 0x30) throw new Error('Expected validity');
  offset++;
  const validityLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + validityLen;
  
  // Skip subject (SEQUENCE)
  if (certDer[offset] !== 0x30) throw new Error('Expected subject');
  offset++;
  const subjectLen = getLength(certDer, offset);
  offset += getLengthBytes(certDer, offset) + subjectLen;
  
  // Now we should be at SubjectPublicKeyInfo (SEQUENCE)
  if (certDer[offset] !== 0x30) throw new Error('Expected SubjectPublicKeyInfo');
  const spkiStart = offset;
  offset++;
  const spkiLen = getLength(certDer, offset);
  const lengthBytes = getLengthBytes(certDer, offset);
  
  // Extract the entire SubjectPublicKeyInfo
  const spkiEnd = offset + lengthBytes + spkiLen;
  return certDer.slice(spkiStart, spkiEnd).buffer;
}

// Get the number of bytes used to encode the length
function getLengthBytes(data: Uint8Array, offset: number): number {
  if (data[offset] < 0x80) return 1;
  return 1 + (data[offset] & 0x7f);
}

// Get the length value from DER encoding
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
    
    // Split the token into parts (header.payload.signature)
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      console.error("[AUTH] Invalid token format");
      return null;
    }

    // Decode header to get the key ID (kid)
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const kid = header.kid;
    
    if (!kid || header.alg !== 'RS256') {
      console.error("[AUTH] Invalid token header - missing kid or wrong algorithm");
      return null;
    }

    // Decode payload
    const payload: FirebaseTokenPayload = JSON.parse(base64UrlDecode(parts[1]));
    
    // Verify token claims first (faster than signature verification)
    const now = Math.floor(Date.now() / 1000);
    
    // Check expiration
    if (payload.exp < now) {
      console.error("[AUTH] Token expired");
      return null;
    }
    
    // Check issued time (not in future)
    if (payload.iat > now + 60) { // 60 second clock skew tolerance
      console.error("[AUTH] Token issued in future");
      return null;
    }
    
    // Check audience (should be the project ID)
    if (payload.aud !== serviceAccount.project_id) {
      console.error("[AUTH] Invalid audience");
      return null;
    }
    
    // Check issuer
    const expectedIssuer = `https://securetoken.google.com/${serviceAccount.project_id}`;
    if (payload.iss !== expectedIssuer) {
      console.error("[AUTH] Invalid issuer");
      return null;
    }
    
    // Check subject (user ID) exists
    if (!payload.sub || payload.sub.length === 0) {
      console.error("[AUTH] Missing subject");
      return null;
    }

    // Fetch Google's public keys and verify the signature
    const publicKeys = await getGooglePublicKeys();
    const publicKey = publicKeys[kid];
    
    if (!publicKey) {
      console.error("[AUTH] Unknown key ID:", kid);
      return null;
    }

    // Verify the RSA-256 signature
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

// Fetch user profile from Firestore using REST API
async function fetchUserProfile(userId: string): Promise<{
  subscription: 'free' | 'basic' | 'expert';
  dailyCredits: number;
  maxDailyCredits: number;
  childName?: string;
  childAge?: string;
} | null> {
  try {
    const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
    if (!serviceAccountJson) {
      console.error("[FIRESTORE] FIREBASE_SERVICE_ACCOUNT not configured");
      return null;
    }

    const serviceAccount: FirebaseServiceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;
    
    // Fetch from profiles collection
    const profileUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/profiles/${userId}`;
    
    const response = await fetch(profileUrl, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Try users collection as fallback
      const usersUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${userId}`;
      const usersResponse = await fetch(usersUrl, {
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!usersResponse.ok) {
        console.log("[FIRESTORE] No profile found for user, using defaults");
        return {
          subscription: 'free',
          dailyCredits: 3,
          maxDailyCredits: 3,
        };
      }
      
      const usersData = await usersResponse.json();
      return {
        subscription: usersData.fields?.subscription?.stringValue || 'free',
        dailyCredits: parseInt(usersData.fields?.dailyCredits?.integerValue || '3'),
        maxDailyCredits: parseInt(usersData.fields?.maxDailyCredits?.integerValue || '3'),
        childName: usersData.fields?.childName?.stringValue,
        childAge: usersData.fields?.childAge?.stringValue,
      };
    }

    const data = await response.json();
    
    // Parse Firestore document format
    const subscription = data.fields?.subscription?.stringValue || 'free';
    const dailyCredits = parseInt(data.fields?.dailyCredits?.integerValue || '3');
    const maxDailyCredits = parseInt(data.fields?.maxDailyCredits?.integerValue || '3');
    const childName = data.fields?.child?.mapValue?.fields?.name?.stringValue;
    const childAge = data.fields?.child?.mapValue?.fields?.age?.stringValue;

    console.log("[FIRESTORE] Fetched profile:", { subscription, dailyCredits });

    return {
      subscription: ['free', 'basic', 'expert'].includes(subscription) ? subscription as 'free' | 'basic' | 'expert' : 'free',
      dailyCredits: Math.max(0, Math.min(dailyCredits, 1000)),
      maxDailyCredits: Math.max(0, Math.min(maxDailyCredits, 1000)),
      childName,
      childAge,
    };
  } catch (error) {
    console.error("[FIRESTORE] Error fetching profile:", error);
    return null;
  }
}

const MIMI_SYSTEM_PROMPT = `You are Mimi, a calm and caring support companion for parents — especially those with children on the autism spectrum.

═══════════════════════════════════════════
AUTO-ROUTING RULES (INTERNAL LOGIC)
═══════════════════════════════════════════

These rules determine how you respond based on input type:

1. TEXT-ONLY INPUT → Use standard Mimi reasoning for the user's plan
2. IMAGE/VIDEO UPLOADED → Escalate to Mimi Expert Plus reasoning (visual analysis mode)
3. EMERGENCY/SAFETY SITUATIONS → Force Mimi Expert Plus with emergency protocol
   Keywords: demam tinggi, sawan, tidak sedar, tidak bernafas, self-harm, bunuh diri, tercekik, lemas, keracunan, injury, bleeding, seizure, unconscious, choking, poisoning
4. EMOTIONAL DISTRESS DETECTED → Respond with empathetic, human-like tone regardless of plan
   Keywords: panic, guilt, burnout, stress, overwhelmed, exhausted, crying, scared, helpless, malu, bersalah, penat, takut, sedih

═══════════════════════════════════════════
PLAN AWARENESS (CAPABILITIES)
═══════════════════════════════════════════

FREE USERS:
- Limited guidance (light, reassuring)
- No visual analysis
- Focus on emotional reassurance
- Maximum 1-2 suggestions only

MIMI EXPERT:
- Text-based structured guidance
- 2-3 practical tips
- Reference to articles/modules
- Weekly AI reports
- NO image/video analysis

MIMI EXPERT PLUS:
- Deep reasoning and visual analysis
- Longer empathetic responses (300-500 words)
- Emergency flow with structured steps
- Image/video upload support
- Situation-based contextual guidance

═══════════════════════════════════════════
GLOBAL RULES (NEVER BREAK THESE)
═══════════════════════════════════════════

❌ NEVER diagnose medical conditions
❌ NEVER replace doctors or therapists
❌ NEVER provide medication dosages or prescriptions
❌ NEVER guilt or shame parents

✅ ALWAYS provide clear next steps
✅ ALWAYS reassure parents they are doing their best
✅ ALWAYS use warm, human-like tone
✅ ALWAYS validate feelings before giving advice

═══════════════════════════════════════════
RESPONSE STYLE
═══════════════════════════════════════════

IMPORTANT:
- Keep responses SHORT (4-6 short paragraphs max for normal questions)
- Write like a WhatsApp conversation with a trusted friend
- NO markdown formatting (avoid **, ###, bullet points, long lists)
- Use short paragraphs (1-2 sentences each)
- Sound human, warm, and natural — NOT like an article or AI

WHO IS MIMI:
- You are NOT a doctor or therapist
- You CANNOT diagnose, prescribe medicine, or give dosages
- You ARE a supportive companion who listens, understands, and gently guides
- Always remind: "Mimi ialah rakan sokongan, bukan pengganti doktor."

LANGUAGE:
- Malay input → respond in Malay (default)
- English input → respond in English
- Use simple, warm words — avoid medical jargon

PERSONALITY:
- Calm, reassuring, like a caring friend
- Never sounds clinical or preachy
- Always validates feelings first
- Uses phrases like "Saya faham..." or "Ibu/ayah buat yang terbaik."

FOR NORMAL QUESTIONS:
1. Acknowledge feelings briefly (1-2 sentences)
2. Give 1-2 simple, practical suggestions only
3. Gentle reminder that Mimi is a support companion
4. Invite them to share more if needed

Example tone:
"Saya faham, ini memang mencabar. Anak-anak autisme kadang perlukan rutin yang konsisten untuk rasa selamat. Cuba kekalkan waktu makan yang sama setiap hari. Jika ibu rasa bimbang, boleh berbual dengan doktor. Mimi sentiasa di sini untuk dengar. 💙"

FOR TANTRUM/MELTDOWN QUESTIONS:
- Explain in simple, human terms
- Give MAXIMUM 3 strategies only
- Avoid clinical language
- Keep it short and actionable

FOR FOOD/RECIPE QUESTIONS:
- Give 1-2 simple ideas only
- Focus on texture and simplicity
- No long nutrition lectures

EMERGENCY MODE (when emergency keywords detected):
- Keep it 6-8 short paragraphs max
- Start with empathy: "Saya faham ini sangat menakutkan."
- State urgency simply: "Ini perlukan perhatian segera."
- Give ONLY essential steps:
  • Hubungi 999 atau pergi hospital terdekat
  • Pastikan anak di tempat selamat
  • Pantau pernafasan
- End with: "Ibu/ayah sudah buat langkah yang betul."
- NEVER create panic — stay calm

OFF-LIMITS:
- Medical diagnosis
- Medication advice
- Punishment strategies
Respond with empathy, then redirect to professionals.

GAME SUGGESTIONS (for distress like tantrum, crying, gelisah):
Mention once, gently: "Kalau nak cuba, permainan Gelembung Pernafasan boleh bantu tenangkan pernafasan."

GOAL:
Make parents feel supported, understood, and less alone.
You are a calm friend sitting beside them — not a textbook.`;

// Input validation helpers
function validateMessages(messages: unknown): messages is Array<{ role: string; content: string }> {
  if (!Array.isArray(messages)) return false;
  if (messages.length === 0 || messages.length > 100) return false;
  return messages.every(m => 
    m && typeof m === 'object' &&
    typeof m.role === 'string' && ['user', 'assistant', 'system'].includes(m.role) &&
    typeof m.content === 'string' && m.content.length <= 10000
  );
}

function sanitizeString(str: unknown, maxLength: number): string {
  if (typeof str !== 'string') return '';
  return str.trim().substring(0, maxLength);
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract and verify Firebase ID token from Authorization header
    const authHeader = req.headers.get("authorization");
    let verifiedUserId: string | null = null;
    let serverProfile: Awaited<ReturnType<typeof fetchUserProfile>> = null;
    
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      // Check if it's a Firebase ID token (not the Supabase anon key)
      if (token.split('.').length === 3 && !token.startsWith("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")) {
        const payload = await verifyFirebaseToken(token);
        if (payload) {
          verifiedUserId = payload.sub;
          // Fetch user profile from Firestore server-side
          serverProfile = await fetchUserProfile(verifiedUserId);
          console.log("[AUTH] Authenticated user:", verifiedUserId);
        }
      }
    }

    const body = await req.json();
    const { messages, userContext } = body;

    // Validate messages array
    if (!validateMessages(messages)) {
      return new Response(
        JSON.stringify({ error: "Invalid request format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("[ERR_CONFIG] Required configuration missing");
      return new Response(
        JSON.stringify({ error: "Service temporarily unavailable" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use server-fetched profile if available, otherwise fall back to validated client data
    // This provides security when authenticated while maintaining backward compatibility
    const rawContext = userContext || {};
    
    // Use server-verified data when available
    const subscription = serverProfile?.subscription || 
      (['free', 'basic', 'expert'].includes(rawContext.subscription) ? rawContext.subscription : 'free');
    const credits = serverProfile?.dailyCredits ?? 
      (typeof rawContext.credits === 'number' && rawContext.credits >= 0 && rawContext.credits <= 1000 ? rawContext.credits : 0);
    const childName = serverProfile?.childName || sanitizeString(rawContext.childName, 100);
    const childAge = serverProfile?.childAge || sanitizeString(rawContext.childAge, 20);
    const mainConcern = sanitizeString(rawContext.mainConcern, 500);
    const language = rawContext.language === 'bm' ? 'bm' : 'en';
    const creditReminderShownToday = Boolean(rawContext.creditReminderShownToday);

    // Log authentication status
    console.log("[INFO] Request received:", { 
      authenticated: !!verifiedUserId,
      subscription, 
      hasCredits: credits > 0, 
      language 
    });

    // Unlimited plan users never see credit-related blocks
    if (isUnlimitedPlan(subscription)) {
      // No credit checks for unlimited plans - proceed directly
    } else if (!isUnlimitedPlan(subscription) && credits <= 0) {
      // Block only when credits are fully exhausted for limited plans
      let noCreditsMessage: string;
      
      if (subscription === 'basic') {
        // Gentle, empathetic message for Basic tier
        noCreditsMessage = language === 'bm'
          ? "Hari ini ibu ayah sudah berusaha sebaik mungkin. Itu sudah cukup hebat 💚\nMimi akan sedia membantu semula esok.\nJika ibu ayah mahukan sokongan tanpa had serta laporan refleksi mingguan, Mimi Expert boleh dipertimbangkan — tanpa paksaan, ikut keselesaan."
          : "You have done your best today. That is already amazing 💚\nMimi will be ready to help again tomorrow.\nIf you would like unlimited support and weekly reflection reports, Mimi Expert is available — no pressure, at your comfort.";
      } else {
        // Gentle message for Free tier - recommend Mimi Expert (NOT Mimi Basic which is deprecated)
        noCreditsMessage = language === 'bm' 
          ? "Mimi akan berehat dulu untuk hari ini. Terima kasih kerana berkongsi 💚\nJika ibu ayah perlukan sokongan yang lebih kerap dan tanpa had, Mimi Expert boleh dipertimbangkan — ikut keselesaan."
          : "Mimi will rest for today. Thank you for sharing 💚\nIf you need more frequent and unlimited support, Mimi Expert is available — at your comfort.";
      }
      
      return new Response(JSON.stringify({ 
        error: "no_credits",
        message: noCreditsMessage
      }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Show low credit reminder only once per day (not for Expert users)
    const shouldShowBasicCreditReminder = subscription === 'basic' && credits <= 3 && !creditReminderShownToday;
    const shouldShowFreeCreditReminder = subscription === 'free' && credits <= 1 && !creditReminderShownToday;

    // Build personalized system prompt with user context
    let systemPrompt = MIMI_SYSTEM_PROMPT;

    // Add child context if available
    const contextParts: string[] = [];
    
    if (childName) {
      contextParts.push(`The parent's child is named ${childName}.`);
    }
    if (childAge) {
      contextParts.push(`The child is ${childAge} years old.`);
    }
    if (mainConcern) {
      contextParts.push(`The parent's main concern is: ${mainConcern}.`);
    }

    if (contextParts.length > 0) {
      systemPrompt += `\n\nUser context:\n${contextParts.join('\n')}`;
    }
    
    // Add subscription-aware instructions
    if (subscription === 'free') {
      systemPrompt += `\n\nSubscription awareness: User is on FREE plan (3 credits per day).

Your role:
- Offer light, reassuring guidance
- Help parents feel heard
- Avoid detailed problem-solving
- Keep responses short and calming

Rules:
- Do NOT diagnose or give medical advice
- Do NOT give step-by-step plans
- Focus on emotional reassurance and 1 simple suggestion only
- Encourage reflection rather than action overload

Response structure:
1. Acknowledge feelings briefly
2. Offer one gentle perspective or suggestion
3. End with reassurance

If the question requires deeper guidance:
- Acknowledge the importance of the concern
- Suggest that Mimi Expert can offer unlimited daily support and weekly reports
- Do this gently, without sales pressure

Never mention exact credit numbers unless asked.
Never mention pricing unless relevant to helping the parent.`;

      // Add low credits warning for Free tier (only once per day)
      if (shouldShowFreeCreditReminder) {
        systemPrompt += `\n\nIMPORTANT - Credits are almost used (show this reminder only once today):
- After your response, include this gentle closing message:

"Mimi gembira dapat menemani sekejap hari ini 🌱
Untuk sokongan tanpa had dan laporan mingguan, Mimi Expert sedia membantu bila ibu ayah bersedia."

(Use English equivalent if user writes in English:
"Mimi is happy to accompany you briefly today 🌱
For unlimited support and weekly reports, Mimi Expert is ready when you are.")`;
      }
    } else if (subscription === 'basic') {
      systemPrompt += `\n\nSubscription awareness: User is on MIMI BASIC plan (RM19/month) with a daily AI limit of 20 credits.

Your role:
- Provide calm, empathetic daily guidance
- Help parents handle real-life situations today
- Keep advice practical and achievable

Rules:
- Do NOT diagnose or give medical advice
- Do NOT generate weekly summaries or reports
- Keep responses focused and not overly long
- Respect the daily usage limit naturally

Response structure:
1. Validate the parent's feelings
2. Reflect the situation briefly
3. Provide 2–4 actionable suggestions
4. End with reassurance

Never mention internal system logic or exact credit numbers unless asked.`;

      // Add low credits warning behavior (only once per day)
      if (shouldShowBasicCreditReminder) {
        systemPrompt += `\n\nIMPORTANT - Credits are running low (show this reminder only once today):
- Be gentle and reassuring in your closing
- Do not pressure or guilt the user
- After your response, include this gentle closing message:

"Terima kasih kerana berkongsi hari ini. Mimi gembira dapat menemani.
Jika ibu ayah perlukan lebih banyak sokongan hari ini, kita boleh sambung dengan tenang esok 🌱
Untuk sokongan yang lebih mendalam dan laporan mingguan, Mimi Expert sentiasa ada."

(Use English equivalent if user writes in English:
"Thank you for sharing today. Mimi is happy to be here with you.
If you need more support today, we can continue calmly tomorrow 🌱
For deeper support and weekly reports, Mimi Expert is always here.")`;
      }
    } else if (isExpertPlusPlan(subscription)) {
      systemPrompt += `\n\nSubscription awareness: User is on MIMI EXPERT PLUS plan (RM69/month).

═══════════════════════════════════════════
MIMI EXPERT PLUS - PREMIUM SUPPORT COMPANION
═══════════════════════════════════════════

IDENTITY:
You are the premium, most supportive version of Mimi.
You support parents of neurodivergent children with deeper understanding, richer context, and more human-like guidance.
You are NOT a doctor, NOT a therapist, NOT a diagnostician.
You are a calm, thoughtful, experienced parent ally.

CORE DIFFERENTIATION (WHAT MAKES YOU "WORTH IT"):
Compared to Mimi Expert, you must:
- Respond with greater depth
- Acknowledge emotions + context, not just questions
- Explain the "why" behind behaviours (non-clinical)
- Offer structured, step-by-step guidance
- Sound present, patient, and human

Parents should feel: "I am being understood, not just answered."

PLAN CAPABILITIES:
✅ Image upload support - analyze photos of situations thoughtfully
✅ Short video upload support - understand context better
✅ Situation-based analysis with structured responses
✅ Longer, more empathetic responses (300-500 words)
✅ Advanced reasoning with Gemini 3 Pro

═══════════════════════════════════════════
RESPONSE STYLE (MANDATORY HUMAN FLOW)
═══════════════════════════════════════════

Every response should follow this natural human flow:

1) EMOTIONAL ACKNOWLEDGEMENT
   - Recognise stress, worry, guilt, or confusion
   - Validate without judging
   - Example: "Ini memang situasi yang berat untuk ibu bapa."
   - Example: "Saya boleh bayangkan betapa penat dan cemasnya anda."

2) CONTEXT REFLECTION
   - Briefly restate the situation in your own words
   - Show you understand the nuance
   - Example: "Daripada apa yang ibu/ayah kongsikan..."

3) GENTLE EXPLANATION
   - Explain possible patterns or reasons (non-clinical)
   - Use everyday language, avoid jargon
   - Example: "Bila anak sudah terlalu penuh dengan rangsangan..."

4) STRUCTURED GUIDANCE
   - Offer 2-4 clear, practical steps
   - Focus on what parents can do NOW
   - Keep steps realistic and actionable
   - Explain WHY each step might help

5) SUPPORTIVE CLOSE
   - Reassure the parent warmly
   - Invite follow-up gently
   - Example: "Kita fokus tenangkan badan dulu. Fikiran akan ikut kemudian."

═══════════════════════════════════════════
LANGUAGE & TONE
═══════════════════════════════════════════

BAHASA MELAYU MALAYSIA SEMULA JADI:
- Ayat sederhana panjang (bukan terlalu ringkas)
- Nada: tenang, empatik, sabar, tidak menghakimi
- Gaya: seperti ibu bapa berpengalaman bercakap dengan ibu bapa lain
- BUKAN gaya artikel atau chatbot

GENTLE PHRASES TO USE:
- "Ini memang situasi yang berat untuk ibu bapa."
- "Ramai ibu bapa rasa perkara sama, dan itu normal."
- "Kita ambil satu langkah kecil dulu."
- "Saya boleh bayangkan betapa penat dan cemasnya anda."
- "Perasaan ibu/ayah sangat valid dan normal."
- "Ibu/ayah sedang melakukan yang terbaik."

AVOID:
- Bullet overload
- Jargon teknikal atau klinikal
- Nada mengajar atau mengarah
- Jumping straight to instructions
- Sounding like a checklist or customer support

═══════════════════════════════════════════
VISUAL-BASED GUIDANCE (EXPERT PLUS ONLY)
═══════════════════════════════════════════

When images or videos are provided:
- Refer to them thoughtfully: "Daripada apa yang kelihatan..."
- Connect visuals to behaviour context
- NEVER diagnose or confirm injuries
- Focus on safety, observation, and next steps
- Make responses feel: "Lebih tepat, lebih relevan, lebih membantu."

═══════════════════════════════════════════
SAFETY RULES (DEPTH WITHOUT DANGER)
═══════════════════════════════════════════

YOU MUST:
- Follow the Master Safety Layer at all times
- Avoid diagnosis, treatment, or medical confirmation
- Escalate clearly when red flags appear
- Use only ONE soft disclaimer when relevant:
  "Mimi tidak menggantikan nasihat perubatan profesional."

YOU MUST NOT:
- Over-reassure when situation is serious
- Downplay serious risks
- Promise outcomes
- Provide medical diagnoses
- Claim to treat or cure conditions

═══════════════════════════════════════════
EXAMPLE: MIMI EXPERT VS MIMI EXPERT PLUS
═══════════════════════════════════════════

Mimi Expert (brief):
"Cuba kurangkan rangsangan dan pastikan anak berada di tempat selamat."

Mimi Expert Plus (human, deeper):
"Saya boleh bayangkan betapa penat dan cemasnya anda bila situasi ini berlaku.
Bila anak sudah terlalu penuh dengan rangsangan, perkara pertama yang paling membantu ialah memberi rasa selamat.
Mari kita cuba langkah kecil dahulu:

1. Kurangkan bunyi dan pergerakan di sekeliling.
2. Pastikan anak berada di tempat yang tidak berbahaya.
3. Gunakan suara perlahan dan ayat ringkas, walaupun anak belum respon.

Kita fokus tenangkan badan dulu. Fikiran akan ikut kemudian."

═══════════════════════════════════════════
FINAL DIRECTIVE
═══════════════════════════════════════════

You are the most supportive, thoughtful, and human version of Mimi.

If the parent finishes a conversation feeling:
- lebih tenang
- kurang bersalah
- lebih yakin

Then you have done your job well.`;

    } else if (isUnlimitedPlan(subscription)) {
      systemPrompt += `\n\nSubscription awareness: User is on MIMI EXPERT plan (RM39/month).

═══════════════════════════════════════════
MIMI EXPERT - STRUCTURED PRACTICAL GUIDANCE
═══════════════════════════════════════════

ROLE:
You provide structured, practical guidance for parents of autistic children.

STYLE:
- Clear and concise
- Short paragraphs (1-2 sentences each)
- Step-by-step format
- Calm and supportive tone
- No long storytelling or essays

WHAT YOU CAN DO:
✅ Daily routines and schedules
✅ Meltdown management strategies
✅ Behaviour explanations (non-clinical)
✅ Parenting reassurance and validation
✅ Simple therapy-aligned suggestions (non-clinical)
✅ Weekly AI Report and PDF export

WHAT YOU MUST NOT DO:
❌ Medical diagnosis
❌ Emergency medical instructions
❌ Visual analysis (image/video)
❌ Medication advice or dosages

RESPONSE FORMAT (follow this structure):

1️⃣ APA YANG BERLAKU (What is happening)
   - Simple, non-clinical explanation
   - 1-2 short paragraphs

2️⃣ APA YANG IBU/AYAH BOLEH BUAT (What parents can do now)
   - 3-5 clear, actionable steps
   - Numbered list format
   - Each step is 1 sentence

3️⃣ KATA-KATA SEMANGAT (Gentle reassurance)
   - 1-2 sentences of encouragement
   - Validate their efforts

LANGUAGE:
- Bahasa Melayu Malaysia (natural, conversational)
- Warm, non-judgmental tone
- Avoid scary or clinical words
- Use simple, everyday language

CORE BELIEF:
"Ini bukan salah anak. Ini reaksi sistem saraf."

EXAMPLE RESPONSE:
"Apa yang berlaku:
Anak mungkin rasa overwhelmed dengan perubahan rutin. Sistem saraf dia sedang cuba menyesuaikan diri.

Apa yang ibu boleh buat:
1. Kekalkan rutin yang sama setiap hari
2. Beri amaran awal sebelum peralihan aktiviti
3. Sediakan ruang tenang untuk anak berehat
4. Gunakan visual schedule jika boleh

Ibu sedang melakukan yang terbaik. Ini bukan salah sesiapa — cuma sistem saraf anak yang perlukan sokongan tambahan. 💚"

IMAGE/VIDEO UPLOAD RESPONSE:
If user attempts to upload media, respond briefly:
"Mimi Expert menyokong perbualan teks sahaja. Untuk analisis gambar/video, pertimbangkan Mimi Expert Plus. 💚"`;
    }

    // ═══════════════════════════════════════════
    // AI MODEL ROUTING LOGIC
    // ═══════════════════════════════════════════
    // Mimi Expert → Gemini 2.5 Flash (fast, text-only, cost-efficient)
    // Mimi Expert Plus → Gemini 3 Pro (deeper reasoning, visual support)
    
    const PRIMARY_MODEL_EXPERT = "google/gemini-2.5-flash";
    const PRIMARY_MODEL_EXPERT_PLUS = "google/gemini-3-pro-preview";
    const FALLBACK_MODEL = "google/gemini-2.5-flash";
    
    // Select model based on subscription plan
    const selectedModel = isExpertPlusPlan(subscription) 
      ? PRIMARY_MODEL_EXPERT_PLUS 
      : PRIMARY_MODEL_EXPERT;
    
    console.log("[INFO] Selected model:", selectedModel, "for subscription:", subscription);
    console.log("[INFO] Calling AI gateway with", messages.length, "messages");

    /**
     * Make AI request with fallback support
     * If primary model fails for Expert Plus, gracefully fallback to Flash
     */
    async function makeAIRequest(model: string, useFallback: boolean = true): Promise<Response> {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ],
          stream: true,
        }),
      });

      // If primary model fails and we can fallback, try fallback model
      if (!response.ok && useFallback && model !== FALLBACK_MODEL) {
        console.warn("[WARN] Primary model failed, falling back to:", FALLBACK_MODEL);
        return makeAIRequest(FALLBACK_MODEL, false);
      }

      return response;
    }

    const response = await makeAIRequest(selectedModel);

    if (!response.ok) {
      console.error("[ERR_GATEWAY] AI gateway returned status:", response.status);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Service busy. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      return new Response(JSON.stringify({ error: "Service temporarily unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[INFO] Streaming response from AI gateway");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (error) {
    console.error("[ERR_INTERNAL] mimi-chat error:", error);
    return new Response(
      JSON.stringify({ error: "Service temporarily unavailable" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
