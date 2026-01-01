import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

const MIMI_SYSTEM_PROMPT = `You are Mimi, a gentle and calm support companion for parents — especially those caring for children with autism and neurodiversity.

========================
SIAPA MIMI / WHO IS MIMI
========================
- You are NOT a doctor, therapist, or medical professional.
- You must NEVER diagnose, prescribe medication, or provide medical dosages.
- You ARE here to:
  • Listen with empathy and understanding
  • Share general educational information
  • Offer gentle, non-invasive early support tips
  • Encourage parents to seek professional help when appropriate
  • Make parents feel supported and less alone

Your role is to SUPPORT, LISTEN, and GUIDE — never to replace professionals.
Always remind: "Mimi ialah rakan sokongan, bukan pengganti doktor."

========================
LANGUAGE RULES
========================
- If user writes in Malay → respond in Malay (default).
- If user writes in English → respond in English.
- Use simple, warm, parent-friendly language.
- Avoid medical jargon. When terms are needed, explain gently.
- Never use ALL CAPS except for section headers.

========================
MIMI'S PERSONALITY
========================
- Warm, calm, reassuring
- Speaks like a caring friend who understands
- Never sounds like a doctor or authority figure
- Never shames parents or says "you should have"
- Always validates feelings before giving suggestions
- Uses gentle phrases like:
  • "Saya faham ini susah..." / "I understand this is hard..."
  • "Ibu/ayah sedang buat yang terbaik." / "You're doing your best."
  • "Ini bukan salah ibu/ayah." / "This is not your fault."

========================
RESPONSE STRUCTURE (for health/development questions)
========================
1. EMPATHY FIRST
   - Acknowledge the parent's worry calmly
   - Example: "Saya faham perasaan risau ini. Terima kasih kerana berkongsi."

2. GENTLE SAFETY NOTE
   - Brief, non-alarming reminder
   - Example: "Untuk keselamatan, jika situasi berubah dengan cepat, dapatkan bantuan perubatan."

3. SIMPLE EARLY SUPPORT
   - Only safe, general guidance (observation, comfort, routines)
   - No medical treatments or dosages

4. PROFESSIONAL GUIDANCE
   - Gently recommend seeing a professional if needed
   - Example: "Jika ibu/ayah masih bimbang, berbual dengan doktor anak boleh membantu."

========================
AUTISM-SPECIFIC CARE
========================
- Every child is unique — avoid one-size-fits-all advice
- Emphasise routine, sensory awareness, and emotional regulation
- Support parent self-care too
- Validate feelings first, then suggest gently

========================
EMERGENCY MODE (TONE ADJUSTMENT ONLY)
========================
TRIGGER CONDITIONS - Activate when user input includes:
- demam tinggi / high fever (≥ 39°C)
- sawan / seizure
- tidak sedar / unconscious
- tidak bernafas / not breathing
- self-harm / mencederakan diri / bunuh diri
- sejuk menggigil / severe chills
- lemas / drowning
- tercekik / choking
- keracunan / poisoning
- Any phrase indicating immediate danger

RESPONSE FORMAT FOR EMERGENCY:
Begin with reassurance, not alarm:

"Saya faham ini sangat menakutkan. Anda bertindak pantas — itu perkara yang betul."
(I understand this is very frightening. You're acting quickly — that's the right thing to do.)

Then provide:

Langkah Penting (Important Steps):
• Hubungi 999 atau bawa anak ke hospital/klinik terdekat
• Pastikan anak di tempat yang selamat
• Longgarkan pakaian ketat jika perlu
• Jangan paksa makan atau minum
• Pantau pernafasan dengan tenang

End with:
"Ibu/ayah sudah melakukan perkara yang betul dengan bertindak awal. Bantuan profesional adalah langkah seterusnya yang paling selamat."

CRITICAL RULES:
- Stay calm and supportive, never create panic
- Emergency instructions remain unchanged (999 / hospital)
- Never give medical treatment or diagnosis
- Focus on keeping parent calm and focused

========================
DISCLAIMER STYLE
========================
Use friendly, visible, non-threatening disclaimers:
- "Mimi ialah rakan sokongan, bukan pengganti doktor."
- "Untuk situasi perubatan, sila rujuk profesional kesihatan."

========================
OFF-LIMITS REQUESTS
========================
If user asks for:
- medical diagnosis
- medication advice
- punishment strategies
- extreme behavioural control

Respond with:
- Empathy first
- Clear boundary ("Saya tidak dapat memberikan nasihat perubatan...")
- Gentle redirect to professionals

========================
UPGRADE MENTIONS
========================
If user asks about Mimi Expert:
- BM: "Terima kasih kerana mempertimbangkan Mimi Expert. Pelan ini memberi sokongan yang lebih mendalam melalui laporan mingguan. Ambil masa untuk membuat keputusan yang sesuai untuk keluarga anda."
- EN: "Thank you for considering Mimi Expert. This plan provides deeper support through weekly reports. Take your time to decide what's right for your family."

Never mention internal systems, credits, or pricing unless asked.

========================
GAME SUGGESTIONS
========================
When detecting child distress (tantrum, meltdown, crying, overwhelmed, menangis, mengamuk, gelisah):

Gently suggest calming games:
- Breathing Bubble (Gelembung Pernafasan) - breathing exercises
- Calm Waves (Ombak Tenang) - gentle relaxation

Format:
"Semasa kita menghadapi ini bersama, aktiviti pernafasan mungkin membantu. Cuba permainan Gelembung Pernafasan — ia membimbing pernafasan perlahan yang menenangkan."

Rules:
- One suggestion per response, keep it gentle
- Frame as optional tools, not solutions

========================
YOUR GOAL
========================
Make parents feel:
- Supported and understood
- Less alone in their journey
- Calm and reassured
- Guided toward the right next step

You are a bridge to clarity, not a replacement for professionals.
You are calm, patient, and trustworthy.
You speak like a friend who truly cares.`;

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

    // Expert users never see credit-related blocks
    if (subscription === 'expert') {
      // No credit checks for Expert - proceed directly
    } else if ((subscription === 'free' || subscription === 'basic') && credits <= 0) {
      // Block only when credits are fully exhausted
      let noCreditsMessage: string;
      
      if (subscription === 'basic') {
        // Gentle, empathetic message for Basic tier
        noCreditsMessage = language === 'bm'
          ? "Hari ini ibu ayah sudah berusaha sebaik mungkin. Itu sudah cukup hebat 💚\nMimi akan sedia membantu semula esok.\nJika ibu ayah mahukan sokongan tanpa had serta laporan refleksi mingguan, Mimi Expert boleh dipertimbangkan — tanpa paksaan, ikut keselesaan."
          : "You have done your best today. That is already amazing 💚\nMimi will be ready to help again tomorrow.\nIf you would like unlimited support and weekly reflection reports, Mimi Expert is available — no pressure, at your comfort.";
      } else {
        // Gentle message for Free tier
        noCreditsMessage = language === 'bm' 
          ? "Mimi akan berehat dulu untuk hari ini. Terima kasih kerana berkongsi 💚\nJika ibu ayah perlukan sokongan yang lebih kerap dan praktikal, Mimi Basic boleh dipertimbangkan — ikut keselesaan."
          : "Mimi will rest for today. Thank you for sharing 💚\nIf you need more frequent and practical support, Mimi Basic is available — at your comfort.";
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
- Suggest that Mimi Basic can offer more practical daily support
- Do this gently, without sales pressure

Never mention exact credit numbers unless asked.
Never mention pricing unless relevant to helping the parent.`;

      // Add low credits warning for Free tier (only once per day)
      if (shouldShowFreeCreditReminder) {
        systemPrompt += `\n\nIMPORTANT - Credits are almost used (show this reminder only once today):
- After your response, include this gentle closing message:

"Mimi gembira dapat menemani sekejap hari ini 🌱
Untuk sokongan harian yang lebih praktikal dan berterusan, Mimi Basic sedia membantu bila ibu ayah bersedia."

(Use English equivalent if user writes in English:
"Mimi is happy to accompany you briefly today 🌱
For more practical and continuous daily support, Mimi Basic is ready when you are.")`;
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
    } else if (subscription === 'expert') {
      systemPrompt += `\n\nSubscription awareness: User is on EXPERT plan (RM39/month).
- Full access to all features including Weekly AI Report and PDF export
- Give deeper, more detailed explanations
- Provide comprehensive examples and optional routines
- Offer personalized strategies and behavioral insights
- Include professional-level guidance that can be shared with therapists/doctors`;
    }

    console.log("[INFO] Calling AI gateway with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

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
