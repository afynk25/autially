import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

// ============================================================
// WORLD BANK INCOME CLASSIFICATION - PPP TIERS
// Source: World Bank Country Income Classifications
// ============================================================

// Tier A: High Income (multiplier 1.0 - full price)
export const TIER_A_COUNTRIES = [
  // Asia Pacific High Income
  'MY', 'SG', 'JP', 'KR', 'HK', 'TW', 'AU', 'NZ',
  // Americas High Income
  'US', 'CA',
  // Europe High Income (EU + EFTA)
  'GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'IE', 'PT', 'FI',
  'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT', 'HR',
  'CH', 'NO', 'SE', 'DK', 'IS', 'PL', 'CZ', 'HU', 'RO',
];

// Tier B: Upper-Middle Income (multiplier 0.7 - 70% price)
export const TIER_B_COUNTRIES = [
  // Asia Pacific Upper-Middle
  'ID', 'TH', 'PH', 'VN', 'CN',
  // Americas Upper-Middle
  'BR', 'MX', 'AR', 'CO', 'PE', 'CL',
  // Europe/Middle East Upper-Middle
  'TR', 'RU', 'ZA',
];

// Tier C: Lower-Middle & Low Income (multiplier 0.5 - 50% price)
export const TIER_C_COUNTRIES = [
  // South Asia Lower-Middle
  'IN', 'PK', 'BD', 'LK', 'NP',
  // Africa Lower-Middle & Low
  'NG', 'KE', 'GH', 'TZ', 'UG', 'ET',
  // Southeast Asia Lower-Middle
  'MM', 'KH', 'LA',
];

// Income tier multipliers
export const INCOME_TIER_MULTIPLIERS = {
  A: 1.0,   // High Income - Full price
  B: 0.7,   // Upper-Middle Income - 70%
  C: 0.5,   // Lower-Middle & Low Income - 50%
} as const;

export type IncomeTier = keyof typeof INCOME_TIER_MULTIPLIERS;

// Get income tier for a country
export function getIncomeTier(countryCode: string): IncomeTier {
  if (TIER_A_COUNTRIES.includes(countryCode)) return 'A';
  if (TIER_B_COUNTRIES.includes(countryCode)) return 'B';
  if (TIER_C_COUNTRIES.includes(countryCode)) return 'C';
  
  // Default to Tier A for unknown countries (safer for business)
  console.log(`[PPP] Unknown country ${countryCode}, defaulting to Tier A`);
  return 'A';
}

// Get multiplier for a country
export function getIncomeMultiplier(countryCode: string): number {
  const tier = getIncomeTier(countryCode);
  return INCOME_TIER_MULTIPLIERS[tier];
}

// Supported countries and their configurations
export interface CountryConfig {
  code: string;
  name: string;
  currency: string;
  currencySymbol: string;
  paymentProvider: 'toyyibpay' | 'stripe';
  locale: string;
  incomeTier: IncomeTier;
}

// EU countries that use EUR
export const EU_COUNTRIES = [
  'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'IE', 'PT', 'FI',
  'GR', 'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT', 'HR',
];

// Country to currency mapping - explicit mapping layer
// USD is ONLY for US, never a generic fallback
export const COUNTRY_TO_CURRENCY: Record<string, string> = {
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
  HU: 'HUF',
  RO: 'RON',
  // EU countries → EUR (explicit)
  ...Object.fromEntries(EU_COUNTRIES.map(code => [code, 'EUR'])),
};

// Get currency for a country code
// Priority: explicit mapping → EU check → EUR fallback (not USD)
export const getCurrencyForCountry = (countryCode: string): string => {
  // 1. Check explicit mapping
  if (COUNTRY_TO_CURRENCY[countryCode]) {
    return COUNTRY_TO_CURRENCY[countryCode];
  }
  
  // 2. Check if it's an EU country
  if (EU_COUNTRIES.includes(countryCode)) {
    return 'EUR';
  }
  
  // 3. Fallback to EUR for unknown countries (NOT USD)
  // This ensures EU-adjacent or European countries get EUR
  console.log(`[Geolocation] Unknown country ${countryCode}, defaulting to EUR`);
  return 'EUR';
};

// Currency symbol mapping
const CURRENCY_SYMBOLS: Record<string, string> = {
  MYR: 'RM',
  SGD: 'S$',
  IDR: 'Rp',
  INR: '₹',
  PHP: '₱',
  AUD: 'A$',
  NZD: 'NZ$',
  JPY: '¥',
  KRW: '₩',
  THB: '฿',
  VND: '₫',
  HKD: 'HK$',
  TWD: 'NT$',
  USD: '$',
  CAD: 'C$',
  MXN: 'MX$',
  BRL: 'R$',
  GBP: '£',
  EUR: '€',
  CHF: 'CHF',
  NOK: 'kr',
  SEK: 'kr',
  DKK: 'kr',
  PLN: 'zł',
  CZK: 'Kč',
  HUF: 'Ft',
  RON: 'lei',
};

export const getCurrencySymbol = (currency: string): string => {
  return CURRENCY_SYMBOLS[currency] || currency;
};

export const COUNTRY_CONFIGS: Record<string, CountryConfig> = {
  // Tier A: High Income Countries
  MY: {
    code: 'MY',
    name: 'Malaysia',
    currency: 'MYR',
    currencySymbol: 'RM',
    paymentProvider: 'toyyibpay',
    locale: 'ms-MY',
    incomeTier: 'A',
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    currency: 'SGD',
    currencySymbol: 'S$',
    paymentProvider: 'stripe',
    locale: 'en-SG',
    incomeTier: 'A',
  },
  US: {
    code: 'US',
    name: 'United States',
    currency: 'USD',
    currencySymbol: '$',
    paymentProvider: 'stripe',
    locale: 'en-US',
    incomeTier: 'A',
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    currency: 'GBP',
    currencySymbol: '£',
    paymentProvider: 'stripe',
    locale: 'en-GB',
    incomeTier: 'A',
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    currency: 'AUD',
    currencySymbol: 'A$',
    paymentProvider: 'stripe',
    locale: 'en-AU',
    incomeTier: 'A',
  },
  JP: {
    code: 'JP',
    name: 'Japan',
    currency: 'JPY',
    currencySymbol: '¥',
    paymentProvider: 'stripe',
    locale: 'ja-JP',
    incomeTier: 'A',
  },
  KR: {
    code: 'KR',
    name: 'South Korea',
    currency: 'KRW',
    currencySymbol: '₩',
    paymentProvider: 'stripe',
    locale: 'ko-KR',
    incomeTier: 'A',
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    currency: 'CAD',
    currencySymbol: 'C$',
    paymentProvider: 'stripe',
    locale: 'en-CA',
    incomeTier: 'A',
  },
  NZ: {
    code: 'NZ',
    name: 'New Zealand',
    currency: 'NZD',
    currencySymbol: 'NZ$',
    paymentProvider: 'stripe',
    locale: 'en-NZ',
    incomeTier: 'A',
  },
  // EU countries - all Tier A High Income, use EUR
  DE: {
    code: 'DE',
    name: 'Germany',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'de-DE',
    incomeTier: 'A',
  },
  FR: {
    code: 'FR',
    name: 'France',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'fr-FR',
    incomeTier: 'A',
  },
  NL: {
    code: 'NL',
    name: 'Netherlands',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'nl-NL',
    incomeTier: 'A',
  },
  ES: {
    code: 'ES',
    name: 'Spain',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'es-ES',
    incomeTier: 'A',
  },
  IT: {
    code: 'IT',
    name: 'Italy',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'it-IT',
    incomeTier: 'A',
  },
  BE: {
    code: 'BE',
    name: 'Belgium',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'nl-BE',
    incomeTier: 'A',
  },
  AT: {
    code: 'AT',
    name: 'Austria',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'de-AT',
    incomeTier: 'A',
  },
  IE: {
    code: 'IE',
    name: 'Ireland',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'en-IE',
    incomeTier: 'A',
  },
  PT: {
    code: 'PT',
    name: 'Portugal',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'pt-PT',
    incomeTier: 'A',
  },
  FI: {
    code: 'FI',
    name: 'Finland',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'fi-FI',
    incomeTier: 'A',
  },
  // Non-EUR European High Income countries
  CH: {
    code: 'CH',
    name: 'Switzerland',
    currency: 'CHF',
    currencySymbol: 'CHF',
    paymentProvider: 'stripe',
    locale: 'de-CH',
    incomeTier: 'A',
  },
  NO: {
    code: 'NO',
    name: 'Norway',
    currency: 'NOK',
    currencySymbol: 'kr',
    paymentProvider: 'stripe',
    locale: 'nb-NO',
    incomeTier: 'A',
  },
  SE: {
    code: 'SE',
    name: 'Sweden',
    currency: 'SEK',
    currencySymbol: 'kr',
    paymentProvider: 'stripe',
    locale: 'sv-SE',
    incomeTier: 'A',
  },
  DK: {
    code: 'DK',
    name: 'Denmark',
    currency: 'DKK',
    currencySymbol: 'kr',
    paymentProvider: 'stripe',
    locale: 'da-DK',
    incomeTier: 'A',
  },
  // Tier B: Upper-Middle Income Countries
  ID: {
    code: 'ID',
    name: 'Indonesia',
    currency: 'IDR',
    currencySymbol: 'Rp',
    paymentProvider: 'stripe',
    locale: 'id-ID',
    incomeTier: 'B',
  },
  TH: {
    code: 'TH',
    name: 'Thailand',
    currency: 'THB',
    currencySymbol: '฿',
    paymentProvider: 'stripe',
    locale: 'th-TH',
    incomeTier: 'B',
  },
  PH: {
    code: 'PH',
    name: 'Philippines',
    currency: 'PHP',
    currencySymbol: '₱',
    paymentProvider: 'stripe',
    locale: 'en-PH',
    incomeTier: 'B',
  },
  VN: {
    code: 'VN',
    name: 'Vietnam',
    currency: 'VND',
    currencySymbol: '₫',
    paymentProvider: 'stripe',
    locale: 'vi-VN',
    incomeTier: 'B',
  },
  BR: {
    code: 'BR',
    name: 'Brazil',
    currency: 'BRL',
    currencySymbol: 'R$',
    paymentProvider: 'stripe',
    locale: 'pt-BR',
    incomeTier: 'B',
  },
  MX: {
    code: 'MX',
    name: 'Mexico',
    currency: 'MXN',
    currencySymbol: 'MX$',
    paymentProvider: 'stripe',
    locale: 'es-MX',
    incomeTier: 'B',
  },
  TR: {
    code: 'TR',
    name: 'Turkey',
    currency: 'TRY',
    currencySymbol: '₺',
    paymentProvider: 'stripe',
    locale: 'tr-TR',
    incomeTier: 'B',
  },
  CN: {
    code: 'CN',
    name: 'China',
    currency: 'CNY',
    currencySymbol: '¥',
    paymentProvider: 'stripe',
    locale: 'zh-CN',
    incomeTier: 'B',
  },
  // Tier C: Lower-Middle & Low Income Countries
  IN: {
    code: 'IN',
    name: 'India',
    currency: 'INR',
    currencySymbol: '₹',
    paymentProvider: 'stripe',
    locale: 'en-IN',
    incomeTier: 'C',
  },
  PK: {
    code: 'PK',
    name: 'Pakistan',
    currency: 'PKR',
    currencySymbol: '₨',
    paymentProvider: 'stripe',
    locale: 'en-PK',
    incomeTier: 'C',
  },
  BD: {
    code: 'BD',
    name: 'Bangladesh',
    currency: 'BDT',
    currencySymbol: '৳',
    paymentProvider: 'stripe',
    locale: 'bn-BD',
    incomeTier: 'C',
  },
  NG: {
    code: 'NG',
    name: 'Nigeria',
    currency: 'NGN',
    currencySymbol: '₦',
    paymentProvider: 'stripe',
    locale: 'en-NG',
    incomeTier: 'C',
  },
  KE: {
    code: 'KE',
    name: 'Kenya',
    currency: 'KES',
    currencySymbol: 'KSh',
    paymentProvider: 'stripe',
    locale: 'en-KE',
    incomeTier: 'C',
  },
  LK: {
    code: 'LK',
    name: 'Sri Lanka',
    currency: 'LKR',
    currencySymbol: 'Rs',
    paymentProvider: 'stripe',
    locale: 'en-LK',
    incomeTier: 'C',
  },
  NP: {
    code: 'NP',
    name: 'Nepal',
    currency: 'NPR',
    currencySymbol: 'रू',
    paymentProvider: 'stripe',
    locale: 'ne-NP',
    incomeTier: 'C',
  },
};

// Default config for unknown countries - uses EUR as international fallback, then MYR
// USD is NEVER a generic fallback
const DEFAULT_CONFIG: CountryConfig = {
  code: 'EU',
  name: 'International',
  currency: 'EUR',
  currencySymbol: '€',
  paymentProvider: 'stripe',
  locale: 'en-EU',
  incomeTier: 'A', // Default to Tier A for unknown
};

// Absolute last fallback - Malaysia (base currency)
const ABSOLUTE_FALLBACK_CONFIG: CountryConfig = {
  code: 'MY',
  name: 'Malaysia',
  currency: 'MYR',
  currencySymbol: 'RM',
  paymentProvider: 'toyyibpay',
  locale: 'ms-MY',
  incomeTier: 'A',
};

interface GeolocationContextType {
  country: string | null;
  countryConfig: CountryConfig;
  loading: boolean;
  error: string | null;
  updateCountry: (countryCode: string) => Promise<boolean>;
  detectCountry: () => Promise<string>;
}

const GeolocationContext = createContext<GeolocationContextType | undefined>(undefined);

export const useGeolocation = () => {
  const context = useContext(GeolocationContext);
  if (!context) {
    throw new Error('useGeolocation must be used within a GeolocationProvider');
  }
  return context;
};

// Get country config from country code
// Uses explicit currency mapping for unknown countries
export const getCountryConfig = (countryCode: string): CountryConfig => {
  // 1. Check if we have explicit config
  if (COUNTRY_CONFIGS[countryCode]) {
    return COUNTRY_CONFIGS[countryCode];
  }
  
  // 2. For unknown countries, build config using currency mapping
  const currency = getCurrencyForCountry(countryCode);
  const currencySymbol = getCurrencySymbol(currency);
  
  // 3. If currency resolved to MYR, use absolute fallback (Malaysia)
  if (currency === 'MYR') {
    return ABSOLUTE_FALLBACK_CONFIG;
  }
  
  // 4. Return dynamic config with resolved currency and inferred tier
  const incomeTier = getIncomeTier(countryCode);
  return {
    code: countryCode,
    name: countryCode, // Use code as name for unknown countries
    currency,
    currencySymbol,
    paymentProvider: 'stripe', // International uses Stripe
    locale: 'en-US', // Default English locale
    incomeTier,
  };
};

// Language to country mapping for locale detection
const LANGUAGE_TO_COUNTRY: Record<string, string> = {
  ms: 'MY',
  my: 'MY',
  id: 'ID',
  de: 'DE',
  fr: 'FR',
  nl: 'NL',
  es: 'ES',
  it: 'IT',
  pt: 'PT',
  fi: 'FI',
  sv: 'SE',
  da: 'DK',
  nb: 'NO',
  nn: 'NO',
  pl: 'PL',
  cs: 'CZ',
  hu: 'HU',
  ro: 'RO',
  el: 'GR',
  ja: 'JP',
  ko: 'KR',
  th: 'TH',
  vi: 'VN',
};

// Timezone to country mapping for accurate browser-based detection
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // Asia Pacific
  'Asia/Jakarta': 'ID',
  'Asia/Makassar': 'ID',
  'Asia/Jayapura': 'ID',
  'Asia/Pontianak': 'ID',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Kuching': 'MY',
  'Asia/Singapore': 'SG',
  'Asia/Manila': 'PH',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Saigon': 'VN',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Pacific/Auckland': 'NZ',
  // Americas
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Anchorage': 'US',
  'America/Phoenix': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Mexico_City': 'MX',
  'America/Sao_Paulo': 'BR',
  // Europe
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Vienna': 'AT',
  'Europe/Dublin': 'IE',
  'Europe/Lisbon': 'PT',
  'Europe/Helsinki': 'FI',
  'Europe/Athens': 'GR',
  'Europe/Zurich': 'CH',
  'Europe/Oslo': 'NO',
  'Europe/Stockholm': 'SE',
  'Europe/Copenhagen': 'DK',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
};

// localStorage key for persisted country
const RESOLVED_COUNTRY_KEY = 'resolvedCountry';

// Detect country from browser timezone (most reliable client-side signal)
const detectFromTimezone = (): string | null => {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    console.log('[Geolocation] Browser timezone:', timezone);
    
    // Direct timezone match
    if (TIMEZONE_TO_COUNTRY[timezone]) {
      return TIMEZONE_TO_COUNTRY[timezone];
    }
    
    // Try to infer from timezone region (e.g., "Europe/Paris" → Europe = EU country likely)
    const parts = timezone.split('/');
    if (parts.length >= 1) {
      const region = parts[0];
      
      // If in Europe but not in our map, likely an EU country
      if (region === 'Europe') {
        // For unknown European cities, default to EU/EUR
        console.log('[Geolocation] Unknown European timezone, defaulting to EU');
        return 'EU'; // Will resolve to EUR via getCountryConfig
      }
      
      // If in Asia but not mapped, check common patterns
      if (region === 'Asia') {
        const city = parts[1]?.toLowerCase();
        if (city?.includes('jakarta') || city?.includes('surabaya') || city?.includes('bali')) {
          return 'ID';
        }
      }
    }
    
    return null;
  } catch (e) {
    console.warn('[Geolocation] Timezone detection failed:', e);
    return null;
  }
};

// Detect country from browser locale/language
const detectFromLocale = (): string | null => {
  try {
    // Try navigator.languages first (more comprehensive)
    const languages = navigator.languages || [navigator.language];
    
    for (const locale of languages) {
      if (!locale) continue;
      
      const parts = locale.split('-');
      
      // Priority 1: Check country code from locale (e.g., en-ID → ID, id-ID → ID)
      if (parts.length >= 2) {
        const countryCode = parts[1].toUpperCase();
        if (countryCode.length === 2) {
          console.log(`[Geolocation] Detected country from locale ${locale}: ${countryCode}`);
          return countryCode;
        }
      }
      
      // Priority 2: Check language to suggest country
      const lang = parts[0].toLowerCase();
      if (LANGUAGE_TO_COUNTRY[lang]) {
        return LANGUAGE_TO_COUNTRY[lang];
      }
      
      // Special case: Chinese with region
      if (lang === 'zh') {
        const region = parts[1]?.toUpperCase();
        if (region === 'SG') return 'SG';
        if (region === 'TW') return 'TW';
        if (region === 'HK') return 'HK';
        // Don't return default for zh, continue to next language
      }
    }
    
    return null;
  } catch (e) {
    console.warn('[Geolocation] Locale detection failed:', e);
    return null;
  }
};

// Get persisted country from localStorage
const getPersistedCountry = (): string | null => {
  try {
    const stored = localStorage.getItem(RESOLVED_COUNTRY_KEY);
    if (stored && stored.length === 2) {
      console.log('[Geolocation] Using persisted country:', stored);
      return stored;
    }
  } catch (e) {
    console.warn('[Geolocation] Failed to read localStorage:', e);
  }
  return null;
};

// Persist country to localStorage
const persistCountry = (countryCode: string): void => {
  try {
    localStorage.setItem(RESOLVED_COUNTRY_KEY, countryCode);
    console.log('[Geolocation] Persisted country to localStorage:', countryCode);
  } catch (e) {
    console.warn('[Geolocation] Failed to persist country:', e);
  }
};

// Frontend-first country detection (browser signals take priority)
const detectCountryFrontend = (): string | null => {
  // Priority 1: Timezone-based detection (most reliable)
  const fromTimezone = detectFromTimezone();
  if (fromTimezone) {
    console.log('[Geolocation] Detected from timezone:', fromTimezone);
    return fromTimezone;
  }
  
  // Priority 2: Locale/language-based detection
  const fromLocale = detectFromLocale();
  if (fromLocale) {
    console.log('[Geolocation] Detected from locale:', fromLocale);
    return fromLocale;
  }
  
  return null;
};

interface GeolocationProviderProps {
  children: ReactNode;
}

export const GeolocationProvider: React.FC<GeolocationProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [country, setCountry] = useState<string | null>(() => {
    // Initialize immediately from localStorage for instant display (no flash)
    return getPersistedCountry();
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // IP-based detection via edge function (LAST FALLBACK ONLY)
  // This is unreliable due to edge/proxy IPs
  const detectCountryFromIP = useCallback(async (): Promise<string | null> => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/detect-country`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Only trust IP detection if it's a strong signal (Cloudflare)
        if (data.source === 'cloudflare' && data.country && data.country !== 'XX' && data.country !== 'T1') {
          console.log('[Geolocation] IP fallback (Cloudflare):', data.country);
          return data.country;
        }
        // Don't trust language-based fallback from server - we do that better client-side
        console.log('[Geolocation] IP detection source not reliable:', data.source);
      }
    } catch (e) {
      console.warn('[Geolocation] IP detection failed:', e);
    }
    return null;
  }, []);

  // Main detection function - FRONTEND-FIRST
  // Priority: localStorage > browser signals > Firestore > IP fallback
  const detectCountry = useCallback(async (): Promise<string> => {
    // Priority 1: Check localStorage for persisted country (user's previous session)
    const persisted = getPersistedCountry();
    if (persisted) {
      console.log('[Geolocation] Using persisted country:', persisted);
      return persisted;
    }
    
    // Priority 2: Frontend detection (timezone + locale)
    const frontendDetected = detectCountryFrontend();
    if (frontendDetected) {
      console.log('[Geolocation] Frontend detected:', frontendDetected);
      persistCountry(frontendDetected);
      return frontendDetected;
    }
    
    // Priority 3: IP-based detection (LAST FALLBACK - unreliable)
    const ipDetected = await detectCountryFromIP();
    if (ipDetected) {
      console.log('[Geolocation] IP fallback used:', ipDetected);
      persistCountry(ipDetected);
      return ipDetected;
    }
    
    // Absolute fallback: Malaysia (base currency)
    console.log('[Geolocation] No detection worked, defaulting to MY');
    const fallback = 'MY';
    persistCountry(fallback);
    return fallback;
  }, [detectCountryFromIP]);

  // Load country with priority: user-selected (Firestore) > browser detection
  const loadCountry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // If we already have a country from localStorage (set in useState), 
      // only update if user is logged in and has a stored preference
      const persistedCountry = getPersistedCountry();
      
      // Priority 1: Check Firestore for user's explicitly selected country
      if (user?.uid) {
        const docRef = doc(db, 'profiles', user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.country) {
            // User has explicitly selected a country - use it and persist
            setCountry(data.country);
            persistCountry(data.country);
            setLoading(false);
            return;
          }
        }
      }

      // If localStorage already has a country, use it without re-detecting
      if (persistedCountry) {
        setCountry(persistedCountry);
        setLoading(false);
        return;
      }

      // Priority 2: Auto-detect using frontend-first approach
      const detectedCountry = await detectCountry();
      setCountry(detectedCountry);

      // Persist to Firestore if user is logged in (save detected country)
      if (user?.uid && detectedCountry) {
        try {
          const config = getCountryConfig(detectedCountry);
          const docRef = doc(db, 'profiles', user.uid);
          await updateDoc(docRef, {
            country: detectedCountry,
            currency: config.currency,
            paymentProvider: config.paymentProvider,
            updatedAt: serverTimestamp(),
          });
        } catch (e) {
          // Don't fail silently - Firestore update is secondary
          console.warn('[Geolocation] Failed to persist to Firestore:', e);
        }
      }
    } catch (e) {
      console.error('[Geolocation] Error loading country:', e);
      setError('Failed to detect country');
      // Use frontend detection fallback on error
      const fallback = detectCountryFrontend() || 'MY';
      setCountry(fallback);
      persistCountry(fallback);
    } finally {
      setLoading(false);
    }
  }, [user?.uid, detectCountry]);

  // Update country manually (user explicit selection)
  const updateCountry = useCallback(async (countryCode: string): Promise<boolean> => {
    try {
      const config = getCountryConfig(countryCode);
      
      // Always persist to localStorage (works without login)
      persistCountry(countryCode);
      setCountry(countryCode);
      
      // Persist to Firestore if user is logged in
      if (user?.uid) {
        const docRef = doc(db, 'profiles', user.uid);
        await updateDoc(docRef, {
          country: countryCode,
          currency: config.currency,
          paymentProvider: config.paymentProvider,
          updatedAt: serverTimestamp(),
        });
      }

      return true;
    } catch (e) {
      console.error('[Geolocation] Error updating country:', e);
      setError('Failed to update country');
      return false;
    }
  }, [user?.uid]);

  useEffect(() => {
    loadCountry();
  }, [loadCountry]);

  const countryConfig = getCountryConfig(country || 'MY');

  return (
    <GeolocationContext.Provider
      value={{
        country,
        countryConfig,
        loading,
        error,
        updateCountry,
        detectCountry,
      }}
    >
      {children}
    </GeolocationContext.Provider>
  );
};
