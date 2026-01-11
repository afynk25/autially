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
  // EU countries default to EUR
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
};

// Default config for unknown countries (Malaysia/MYR - base currency)
const DEFAULT_CONFIG: CountryConfig = {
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
export const getCountryConfig = (countryCode: string): CountryConfig => {
  return COUNTRY_CONFIGS[countryCode] || DEFAULT_CONFIG;
};

// Detect country from browser locale
const detectFromLocale = (): string => {
  try {
    const locale = navigator.language || (navigator as Navigator & { userLanguage?: string }).userLanguage || 'en-US';
    const parts = locale.split('-');
    if (parts.length >= 2) {
      const countryCode = parts[1].toUpperCase();
      if (COUNTRY_CONFIGS[countryCode]) {
        return countryCode;
      }
    }
    // Check language to suggest country
    const lang = parts[0].toLowerCase();
    if (lang === 'ms' || lang === 'my') return 'MY';
    if (lang === 'id') return 'ID';
    if (lang === 'zh' && parts[1]?.toUpperCase() === 'SG') return 'SG';
    if (lang === 'de') return 'DE';
    if (lang === 'fr') return 'FR';
    if (lang === 'nl') return 'NL';
  } catch (e) {
    console.warn('[Geolocation] Failed to detect from locale:', e);
  }
  return 'MY'; // Default fallback to Malaysia (base currency)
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
