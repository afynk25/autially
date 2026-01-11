import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

// Supported countries and their configurations
export interface CountryConfig {
  code: string;
  name: string;
  currency: string;
  currencySymbol: string;
  paymentProvider: 'toyyibpay' | 'stripe';
  locale: string;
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
  MY: {
    code: 'MY',
    name: 'Malaysia',
    currency: 'MYR',
    currencySymbol: 'RM',
    paymentProvider: 'toyyibpay',
    locale: 'ms-MY',
  },
  ID: {
    code: 'ID',
    name: 'Indonesia',
    currency: 'IDR',
    currencySymbol: 'Rp',
    paymentProvider: 'stripe',
    locale: 'id-ID',
  },
  SG: {
    code: 'SG',
    name: 'Singapore',
    currency: 'SGD',
    currencySymbol: 'S$',
    paymentProvider: 'stripe',
    locale: 'en-SG',
  },
  US: {
    code: 'US',
    name: 'United States',
    currency: 'USD',
    currencySymbol: '$',
    paymentProvider: 'stripe',
    locale: 'en-US',
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    currency: 'GBP',
    currencySymbol: '£',
    paymentProvider: 'stripe',
    locale: 'en-GB',
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    currency: 'AUD',
    currencySymbol: 'A$',
    paymentProvider: 'stripe',
    locale: 'en-AU',
  },
  PH: {
    code: 'PH',
    name: 'Philippines',
    currency: 'PHP',
    currencySymbol: '₱',
    paymentProvider: 'stripe',
    locale: 'en-PH',
  },
  IN: {
    code: 'IN',
    name: 'India',
    currency: 'INR',
    currencySymbol: '₹',
    paymentProvider: 'stripe',
    locale: 'en-IN',
  },
  // EU countries - all use EUR
  DE: {
    code: 'DE',
    name: 'Germany',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'de-DE',
  },
  FR: {
    code: 'FR',
    name: 'France',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'fr-FR',
  },
  NL: {
    code: 'NL',
    name: 'Netherlands',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'nl-NL',
  },
  ES: {
    code: 'ES',
    name: 'Spain',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'es-ES',
  },
  IT: {
    code: 'IT',
    name: 'Italy',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'it-IT',
  },
  BE: {
    code: 'BE',
    name: 'Belgium',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'nl-BE',
  },
  AT: {
    code: 'AT',
    name: 'Austria',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'de-AT',
  },
  IE: {
    code: 'IE',
    name: 'Ireland',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'en-IE',
  },
  PT: {
    code: 'PT',
    name: 'Portugal',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'pt-PT',
  },
  FI: {
    code: 'FI',
    name: 'Finland',
    currency: 'EUR',
    currencySymbol: '€',
    paymentProvider: 'stripe',
    locale: 'fi-FI',
  },
  // Non-EUR European countries
  CH: {
    code: 'CH',
    name: 'Switzerland',
    currency: 'CHF',
    currencySymbol: 'CHF',
    paymentProvider: 'stripe',
    locale: 'de-CH',
  },
  NO: {
    code: 'NO',
    name: 'Norway',
    currency: 'NOK',
    currencySymbol: 'kr',
    paymentProvider: 'stripe',
    locale: 'nb-NO',
  },
  SE: {
    code: 'SE',
    name: 'Sweden',
    currency: 'SEK',
    currencySymbol: 'kr',
    paymentProvider: 'stripe',
    locale: 'sv-SE',
  },
  DK: {
    code: 'DK',
    name: 'Denmark',
    currency: 'DKK',
    currencySymbol: 'kr',
    paymentProvider: 'stripe',
    locale: 'da-DK',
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
};

// Absolute last fallback - Malaysia (base currency)
const ABSOLUTE_FALLBACK_CONFIG: CountryConfig = {
  code: 'MY',
  name: 'Malaysia',
  currency: 'MYR',
  currencySymbol: 'RM',
  paymentProvider: 'toyyibpay',
  locale: 'ms-MY',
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
  
  // 4. Return dynamic config with resolved currency
  return {
    code: countryCode,
    name: countryCode, // Use code as name for unknown countries
    currency,
    currencySymbol,
    paymentProvider: 'stripe', // International uses Stripe
    locale: 'en-US', // Default English locale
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

// Detect country from browser locale
const detectFromLocale = (): string => {
  try {
    const locale = navigator.language || (navigator as Navigator & { userLanguage?: string }).userLanguage || 'ms-MY';
    const parts = locale.split('-');
    
    // Priority 1: Check country code from locale (e.g., en-FR → FR)
    if (parts.length >= 2) {
      const countryCode = parts[1].toUpperCase();
      // Return any valid country code, not just ones in COUNTRY_CONFIGS
      if (countryCode.length === 2) {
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
      return 'MY'; // Default Chinese to Malaysia (large Chinese population)
    }
  } catch (e) {
    console.warn('[Geolocation] Failed to detect from locale:', e);
  }
  
  // Absolute fallback to Malaysia (base currency)
  return 'MY';
};

interface GeolocationProviderProps {
  children: ReactNode;
}

export const GeolocationProvider: React.FC<GeolocationProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [country, setCountry] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Detect country using Cloudflare headers via edge function
  const detectCountry = useCallback(async (): Promise<string> => {
    try {
      // Call edge function that has access to Cloudflare headers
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
        if (data.country && COUNTRY_CONFIGS[data.country]) {
          return data.country;
        } else if (data.country) {
          // Valid country but not in our supported list - use it anyway
          return data.country;
        }
      }
    } catch (e) {
      console.warn('[Geolocation] Edge function detection failed, falling back to locale:', e);
    }

    // Fallback to browser locale
    return detectFromLocale();
  }, []);

  // Load country from Firestore or detect it
  const loadCountry = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Priority 1: Check Firestore for stored country
      if (user?.uid) {
        const docRef = doc(db, 'profiles', user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.country) {
            setCountry(data.country);
            setLoading(false);
            return;
          }
        }
      }

      // Priority 2 & 3: Detect via Cloudflare or locale
      const detectedCountry = await detectCountry();
      setCountry(detectedCountry);

      // Persist to Firestore if user is logged in
      if (user?.uid) {
        const config = getCountryConfig(detectedCountry);
        const docRef = doc(db, 'profiles', user.uid);
        await updateDoc(docRef, {
          country: detectedCountry,
          currency: config.currency,
          paymentProvider: config.paymentProvider,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (e) {
      console.error('[Geolocation] Error loading country:', e);
      setError('Failed to detect country');
      // Use locale fallback on error
      setCountry(detectFromLocale());
    } finally {
      setLoading(false);
    }
  }, [user?.uid, detectCountry]);

  // Update country manually
  const updateCountry = useCallback(async (countryCode: string): Promise<boolean> => {
    if (!user?.uid) return false;

    try {
      const config = getCountryConfig(countryCode);
      const docRef = doc(db, 'profiles', user.uid);
      
      await updateDoc(docRef, {
        country: countryCode,
        currency: config.currency,
        paymentProvider: config.paymentProvider,
        updatedAt: serverTimestamp(),
      });

      setCountry(countryCode);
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
