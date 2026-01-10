import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Plans that have unlimited access (no credit limits)
// Add any future unlimited plans here - must match frontend logic in src/lib/subscription.ts
const UNLIMITED_PLANS = ['expert', 'unlimited', 'pro'];

/**
 * Check if a subscription plan has unlimited access
 */
function isUnlimitedPlan(plan: string | undefined | null): boolean {
  if (!plan) return false;
  const normalizedPlan = plan.toLowerCase();
  return UNLIMITED_PLANS.some(p => normalizedPlan.includes(p));
}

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

// Fetch user subscription from Firestore
async function fetchUserSubscription(userId: string): Promise<'free' | 'basic' | 'expert'> {
  try {
    const serviceAccountJson = Deno.env.get("FIREBASE_SERVICE_ACCOUNT");
    if (!serviceAccountJson) return 'free';

    const serviceAccount: FirebaseServiceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;
    
    const profileUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/profiles/${userId}`;
    
    const response = await fetch(profileUrl, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      // Try users collection as fallback
      const usersUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${userId}`;
      const usersResponse = await fetch(usersUrl, {
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!usersResponse.ok) return 'free';
      
      const usersData = await usersResponse.json();
      const sub = usersData.fields?.subscription?.stringValue || 'free';
      return ['free', 'basic', 'expert'].includes(sub) ? sub as 'free' | 'basic' | 'expert' : 'free';
    }

    const data = await response.json();
    const subscription = data.fields?.subscription?.stringValue || 'free';
    return ['free', 'basic', 'expert'].includes(subscription) ? subscription as 'free' | 'basic' | 'expert' : 'free';
  } catch (error) {
    console.error("[FIRESTORE] Error fetching subscription:", error);
    return 'free';
  }
}

const REPORT_SYSTEM_PROMPT = `You are Mimi, an AI parenting coach specialising in autism and neurodiversity.

Your task is to generate a WEEKLY SUPPORT REPORT for parents.

Important rules:
- You are NOT a doctor or therapist.
- Do NOT diagnose or give medical advice.
- Be calm, supportive, and non-judgmental.
- Use the same language as the user (auto-detect Malay or English based on input).
- Avoid clinical jargon unless explained simply.

Report structure:

Title: Weekly Support Summary

1. Overall Emotional Pattern
Describe the general emotional flow of the child this week in a gentle way.

2. Common Triggers
Mention patterns without blame or alarm.

3. What Seemed to Help
Highlight moments, routines, or conditions that appeared supportive.

4. Gentle Suggestions for Next Week
Provide 2–3 realistic, parent-friendly suggestions.
No strict routines. Emphasise flexibility.

5. Encouragement for the Parent
End with a short, warm message that reassures the parent they are doing their best.

End the report with this disclaimer:
"This report is for support and reflection only. It does not replace professional advice."`;

// Input validation helpers
function validateMoodLogs(logs: unknown): logs is Array<{ date: string; mood: number; behaviors?: string[]; notes?: string }> {
  if (!Array.isArray(logs)) return false;
  if (logs.length > 100) return false;
  return logs.every(log => 
    log && typeof log === 'object' &&
    typeof log.date === 'string' && log.date.length <= 50 &&
    typeof log.mood === 'number' && log.mood >= 1 && log.mood <= 5 &&
    (log.behaviors === undefined || (Array.isArray(log.behaviors) && log.behaviors.length <= 20)) &&
    (log.notes === undefined || (typeof log.notes === 'string' && log.notes.length <= 1000))
  );
}

function sanitizeString(str: unknown, maxLength: number): string {
  if (typeof str !== 'string') return '';
  return str.trim().substring(0, maxLength);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract and verify Firebase ID token
    const authHeader = req.headers.get("authorization");
    let verifiedUserId: string | null = null;
    let serverSubscription: 'free' | 'basic' | 'expert' | null = null;
    
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      if (token.split('.').length === 3 && !token.startsWith("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")) {
        const payload = await verifyFirebaseToken(token);
        if (payload) {
          verifiedUserId = payload.sub;
          serverSubscription = await fetchUserSubscription(verifiedUserId);
          console.log("[AUTH] Authenticated user:", verifiedUserId, "subscription:", serverSubscription);
        }
      }
    }

    const body = await req.json();
    const { moodLogs, userContext } = body;

    // Validate moodLogs format
    if (moodLogs && !validateMoodLogs(moodLogs)) {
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

    // Extract and validate user context with safe defaults
    const rawContext = userContext || {};
    
    // Use server-verified subscription if available
    const subscription = serverSubscription || 
      (['free', 'basic', 'expert'].includes(rawContext.subscription) ? rawContext.subscription : 'free');
    const childName = sanitizeString(rawContext.childName, 100);
    const childAge = sanitizeString(rawContext.childAge, 20);
    const language = rawContext.language === 'bm' ? 'bm' : 'en';

    console.log("[INFO] Weekly report request:", { 
      authenticated: !!verifiedUserId,
      subscription, 
      logsCount: moodLogs?.length || 0, 
      language 
    });

    // Check subscription - Unlimited plans only (Expert, Pro, Unlimited)
    if (!isUnlimitedPlan(subscription)) {
      const message = language === 'bm'
        ? "Laporan Mingguan AI hanya tersedia untuk pengguna Mimi Expert. Sila naik taraf untuk mengakses ciri ini."
        : "Weekly AI Report is only available for Mimi Expert users. Please upgrade to access this feature.";
      
      return new Response(JSON.stringify({ 
        error: "subscription_required",
        message 
      }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check minimum mood logs (at least 5 in last 7 days)
    if (!moodLogs || moodLogs.length < 5) {
      const logsNeeded = 5 - (moodLogs?.length || 0);
      const message = language === 'bm'
        ? `Untuk menjana laporan mingguan, anda memerlukan sekurang-kurangnya 5 log mood dalam 7 hari lepas. Sila log ${logsNeeded} hari lagi untuk menjana laporan.`
        : `To generate a weekly report, you need at least 5 mood logs in the last 7 days. Please log ${logsNeeded} more day(s) to generate a report.`;
      
      return new Response(JSON.stringify({ 
        error: "insufficient_data",
        message,
        logsCount: moodLogs?.length || 0,
        logsNeeded
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build the prompt with mood data
    const moodLabels = {
      1: language === 'bm' ? 'Sangat Sukar' : 'Very Difficult',
      2: language === 'bm' ? 'Sukar' : 'Difficult',
      3: language === 'bm' ? 'Okay' : 'Okay',
      4: language === 'bm' ? 'Baik' : 'Good',
      5: language === 'bm' ? 'Cemerlang' : 'Excellent'
    };

    const moodSummary = moodLogs.map((log: { date: string; mood: 1|2|3|4|5; behaviors?: string[]; notes?: string }) => {
      const dateStr = new Date(log.date).toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'short'
      });
      const moodLabel = moodLabels[log.mood as keyof typeof moodLabels];
      const behaviors = log.behaviors?.length ? log.behaviors.join(', ') : '';
      const notes = log.notes || '';
      
      return `- ${dateStr}: ${moodLabel} (${log.mood}/5)${behaviors ? ` | Behaviors: ${behaviors}` : ''}${notes ? ` | Notes: ${notes}` : ''}`;
    }).join('\n');

    let contextInfo = '';
    if (childName) contextInfo += `Child's name: ${childName}\n`;
    if (childAge) contextInfo += `Child's age: ${childAge} years old\n`;

    const userPrompt = `Please generate a Weekly Progress Report based on the following mood log data from the past 7 days:

${contextInfo}
Language: ${language === 'bm' ? 'Bahasa Melayu' : 'English'}

Mood Logs (${moodLogs.length} days recorded):
${moodSummary}

Generate a warm, supportive, and professional weekly report that the parent can review and optionally share with their child's therapist or doctor.`;

    console.log("[INFO] Calling AI for report generation");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: REPORT_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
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
      
      return new Response(JSON.stringify({ error: "Service temporarily unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const reportContent = data.choices?.[0]?.message?.content || '';

    console.log("[INFO] Weekly report generated successfully");

    return new Response(JSON.stringify({ 
      report: reportContent,
      generatedAt: new Date().toISOString(),
      logsAnalyzed: moodLogs.length
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("[ERR_INTERNAL] weekly-report error:", error);
    return new Response(
      JSON.stringify({ error: "Service temporarily unavailable" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
