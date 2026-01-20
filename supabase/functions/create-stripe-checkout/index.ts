import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Firebase types
interface FirebaseServiceAccount {
  project_id: string;
  private_key: string;
  client_email: string;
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
    
    return payload;
  } catch (error) {
    console.error("[AUTH] Token verification failed:", error);
    return null;
  }
}

// ============================================================
// WORLD BANK INCOME CLASSIFICATION - PPP TIERS
// Must match frontend GeolocationContext.tsx
// ============================================================

// Tier A: High Income (multiplier 1.0 - full price)
const TIER_A_COUNTRIES = [
  'MY', 'SG', 'JP', 'KR', 'HK', 'TW', 'AU', 'NZ',
  'US', 'CA',
  'GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'IE', 'PT', 'FI',
  'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT', 'HR',
  'CH', 'NO', 'SE', 'DK', 'IS', 'PL', 'CZ', 'HU', 'RO',
];

// Tier B: Upper-Middle Income (multiplier 0.7 - 70% price)
const TIER_B_COUNTRIES = [
  'ID', 'TH', 'PH', 'VN', 'CN',
  'BR', 'MX', 'AR', 'CO', 'PE', 'CL',
  'TR', 'RU', 'ZA',
];

// Tier C: Lower-Middle & Low Income (multiplier 0.5 - 50% price)
const TIER_C_COUNTRIES = [
  'IN', 'PK', 'BD', 'LK', 'NP',
  'NG', 'KE', 'GH', 'TZ', 'UG', 'ET',
  'MM', 'KH', 'LA',
];

// Income tier multipliers
const INCOME_TIER_MULTIPLIERS: Record<string, number> = {
  A: 1.0,
  B: 0.7,
  C: 0.5,
};

// Get income tier for a country
function getIncomeTier(countryCode: string): string {
  if (TIER_A_COUNTRIES.includes(countryCode)) return 'A';
  if (TIER_B_COUNTRIES.includes(countryCode)) return 'B';
  if (TIER_C_COUNTRIES.includes(countryCode)) return 'C';
  return 'A'; // Default to Tier A
}

// Get multiplier for a country
function getIncomeMultiplier(countryCode: string): number {
  const tier = getIncomeTier(countryCode);
  return INCOME_TIER_MULTIPLIERS[tier] || 1.0;
}

// BASE PRICES IN MYR (cents) - Source of truth
// NOTE: 'basic' is DEPRECATED - only 'expert' and 'expert_plus' available for new subscriptions
const BASE_PRICES_MYR = {
  expert: 3900,      // RM39
  expert_plus: 6900, // RM69
};

// EU countries that use EUR
const EU_COUNTRIES = [
  'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'IE', 'PT', 'FI',
  'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT', 'HR',
];

// Country to currency mapping - explicit mapping layer
// USD is ONLY for US, never a generic fallback
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  // Asia Pacific
  MY: 'MYR',
  SG: 'SGD',
  ID: 'IDR',
  IN: 'INR',
  PH: 'PHP',
  AU: 'AUD',
  NZ: 'NZD',
  JP: 'JPY',
  KR: 'KRW',
  TH: 'THB',
  VN: 'VND',
  HK: 'HKD',
  TW: 'TWD',
  CN: 'CNY',
  // South Asia
  PK: 'PKR',
  BD: 'BDT',
  LK: 'LKR',
  NP: 'NPR',
  // Americas - USD only for US
  US: 'USD',
  CA: 'CAD',
  MX: 'MXN',
  BR: 'BRL',
  // Europe
  GB: 'GBP',
  CH: 'CHF',
  NO: 'NOK',
  SE: 'SEK',
  DK: 'DKK',
  PL: 'PLN',
  CZ: 'CZK',
  TR: 'TRY',
  // Africa
  NG: 'NGN',
  KE: 'KES',
  // EU countries → EUR (explicit)
  ...Object.fromEntries(EU_COUNTRIES.map(code => [code, 'EUR'])),
};

// Get currency for a country code - USD is NOT a fallback
function getCurrencyForCountry(countryCode: string): string {
  if (COUNTRY_TO_CURRENCY[countryCode]) {
    return COUNTRY_TO_CURRENCY[countryCode];
  }
  if (EU_COUNTRIES.includes(countryCode)) {
    return 'EUR';
  }
  console.log(`[STRIPE-CHECKOUT] Unknown country ${countryCode}, defaulting to EUR`);
  return 'EUR';
}

// Fallback exchange rates FROM MYR (1 MYR = X foreign currency)
const FALLBACK_RATES_FROM_MYR: Record<string, number> = {
  MYR: 1,
  USD: 0.21,
  SGD: 0.29,
  GBP: 0.17,
  EUR: 0.20,
  AUD: 0.33,
  IDR: 3400,
  PHP: 12.3,
  INR: 17.8,
  CHF: 0.19,
  NOK: 2.3,
  SEK: 2.2,
  DKK: 1.5,
  PLN: 0.85,
  CZK: 4.9,
  NZD: 0.35,
  JPY: 32,
  CAD: 0.29,
  HKD: 1.65,
  KRW: 290,
  THB: 7.5,
  VND: 5200,
  CNY: 1.5,
  TRY: 7.0,
  MXN: 3.6,
  BRL: 1.0,
  PKR: 59,
  BDT: 25,
  LKR: 68,
  NPR: 28,
  NGN: 330,
  KES: 34,
};

// Cache for exchange rates
let ratesCache: { rates: Record<string, number>; timestamp: number } | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

async function getExchangeRates(): Promise<Record<string, number>> {
  if (ratesCache && Date.now() - ratesCache.timestamp < CACHE_DURATION) {
    return ratesCache.rates;
  }

  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/MYR');
    if (response.ok) {
      const data = await response.json();
      ratesCache = { rates: data.rates, timestamp: Date.now() };
      return data.rates;
    }
  } catch (e) {
    console.warn('[STRIPE-CHECKOUT] Failed to fetch rates, using fallback');
  }
  
  return FALLBACK_RATES_FROM_MYR;
}

// Convert MYR to target currency and round to friendly price
async function convertPrice(myrCents: number, targetCurrency: string): Promise<number> {
  if (targetCurrency === 'MYR') return myrCents;
  
  const rates = await getExchangeRates();
  // Use EUR rate as fallback if currency not found (NOT USD)
  const rate = rates[targetCurrency] || FALLBACK_RATES_FROM_MYR[targetCurrency] || FALLBACK_RATES_FROM_MYR['EUR'];
  const converted = Math.round(myrCents * rate);
  
  // Round to friendly price points
  const amount = converted / 100;
  switch (targetCurrency) {
    case 'IDR':
      return Math.round(amount / 5000) * 5000 * 100;
    case 'INR':
    case 'PHP':
      return Math.round(amount / 10) * 10 * 100;
    case 'JPY':
    case 'KRW':
      return Math.round(amount / 100) * 100 * 100;
    case 'USD':
    case 'SGD':
    case 'AUD':
    case 'GBP':
    case 'EUR':
    case 'CHF':
    case 'NZD':
    case 'CAD':
    case 'HKD':
      const rounded = Math.round(amount);
      return (rounded > 0 ? rounded - 0.01 : rounded) * 100;
    case 'NOK':
    case 'SEK':
    case 'DKK':
    case 'PLN':
    case 'CZK':
      return Math.round(amount) * 100;
    default:
      return Math.round(amount) * 100;
  }
}

// Currency to Stripe currency code mapping - comprehensive list
const STRIPE_CURRENCIES: Record<string, string> = {
  USD: "usd",
  MYR: "myr",
  SGD: "sgd",
  GBP: "gbp",
  EUR: "eur",
  AUD: "aud",
  IDR: "idr",
  PHP: "php",
  INR: "inr",
  CHF: "chf",
  NOK: "nok",
  SEK: "sek",
  DKK: "dkk",
  PLN: "pln",
  CZK: "czk",
  NZD: "nzd",
  JPY: "jpy",
  CAD: "cad",
  HKD: "hkd",
  KRW: "krw",
  THB: "thb",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecretKey) {
      console.error("[STRIPE-CHECKOUT] STRIPE_SECRET_KEY not configured");
      return new Response(
        JSON.stringify({ success: false, error: "Stripe not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify authentication
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ success: false, error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const token = authHeader.substring(7);
    const payload = await verifyFirebaseToken(token);
    
    if (!payload) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = payload.sub;
    const userEmail = payload.email;
    
    const body = await req.json();
    const { plan, currency, country, successUrl, cancelUrl } = body;

    // Only 'expert' and 'expert_plus' plans are available for new subscriptions
    // 'basic' plan is DEPRECATED and blocked from checkout
    if (plan !== 'expert' && plan !== 'expert_plus') {
      console.log(`[STRIPE-CHECKOUT] Rejected invalid/deprecated plan: ${plan}`);
      return new Response(
        JSON.stringify({ success: false, error: "Invalid plan. Only Mimi Expert and Mimi Expert Plus are available." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // IMPORTANT: Currency MUST come from frontend - backend does NOT re-detect
    // If currency not provided, use country to resolve (never default to USD)
    let currencyCode = currency?.toUpperCase();
    const countryCode = country || 'EU';
    
    if (!currencyCode && countryCode) {
      // Resolve currency from country passed by frontend
      currencyCode = getCurrencyForCountry(countryCode);
      console.log(`[STRIPE-CHECKOUT] Resolved currency from country ${countryCode}: ${currencyCode}`);
    }
    
    // Absolute fallback: EUR (NOT USD) - this should rarely happen
    if (!currencyCode) {
      currencyCode = 'EUR';
      console.log('[STRIPE-CHECKOUT] No currency/country provided, defaulting to EUR');
    }
    
    const stripeCurrency = STRIPE_CURRENCIES[currencyCode] || 'eur';
    
    // Get PPP tier and multiplier for the country
    const incomeTier = getIncomeTier(countryCode);
    const incomeMultiplier = getIncomeMultiplier(countryCode);
    
    // Calculate PPP-adjusted price:
    // 1. Get base MYR price
    // 2. Apply PPP multiplier (Tier B = 70%, Tier C = 50%)
    // 3. Convert to target currency
    const basePriceMYR = BASE_PRICES_MYR[plan as keyof typeof BASE_PRICES_MYR];
    const adjustedMYR = Math.round(basePriceMYR * incomeMultiplier);
    const price = await convertPrice(adjustedMYR, currencyCode);

    console.log(`[STRIPE-CHECKOUT] PPP: ${countryCode} → Tier ${incomeTier} (×${incomeMultiplier})`);
    console.log(`[STRIPE-CHECKOUT] Price: MYR${basePriceMYR/100} × ${incomeMultiplier} = MYR${adjustedMYR/100} → ${currencyCode}${price/100}`);

    // Create Stripe Checkout Session
    const checkoutParams = new URLSearchParams({
      "mode": "payment",
      "payment_method_types[0]": "card",
      "line_items[0][price_data][currency]": stripeCurrency,
      "line_items[0][price_data][product_data][name]": `AutiAlly ${plan.charAt(0).toUpperCase() + plan.slice(1)} - 30 Days`,
      "line_items[0][price_data][product_data][description]": `30-day subscription to AutiAlly ${plan.charAt(0).toUpperCase() + plan.slice(1)} plan`,
      "line_items[0][price_data][unit_amount]": String(price),
      "line_items[0][quantity]": "1",
      "success_url": successUrl || `${req.headers.get("origin") || "https://app.autiallly.com"}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      "cancel_url": cancelUrl || `${req.headers.get("origin") || "https://app.autiallly.com"}/subscription`,
      "metadata[userId]": userId,
      "metadata[plan]": plan,
      "metadata[country]": countryCode,
      "metadata[currency]": currencyCode,
      "metadata[incomeTier]": incomeTier,
      "metadata[incomeMultiplier]": String(incomeMultiplier),
      "metadata[baseMYR]": String(basePriceMYR),
      "metadata[adjustedMYR]": String(adjustedMYR),
    });

    if (userEmail) {
      checkoutParams.append("customer_email", userEmail);
    }

    const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${stripeSecretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: checkoutParams.toString(),
    });

    if (!stripeResponse.ok) {
      const errorData = await stripeResponse.json();
      console.error("[STRIPE-CHECKOUT] Stripe error:", errorData);
      return new Response(
        JSON.stringify({ success: false, error: "Failed to create checkout session" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const session = await stripeResponse.json();

    console.log(`[STRIPE-CHECKOUT] Session created: ${session.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        sessionId: session.id,
        checkoutUrl: session.url,
        plan,
        currency: currencyCode,
        amount: price,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[STRIPE-CHECKOUT] Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: "Service temporarily unavailable" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
