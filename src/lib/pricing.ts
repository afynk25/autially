import { CountryConfig, getCountryConfig } from '@/contexts/GeolocationContext';

// Base prices in USD (cents)
export const BASE_PRICES_USD = {
  basic: 499,   // $4.99
  expert: 999,  // $9.99
};

// Fixed prices for Malaysia (in MYR cents)
export const MALAYSIA_PRICES_MYR = {
  basic: 1900,   // RM19
  expert: 3900,  // RM39
};

// Exchange rates cache (daily update)
interface ExchangeRates {
  rates: Record<string, number>;
  lastUpdated: number;
}

let cachedRates: ExchangeRates | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Fallback exchange rates (approximate, updated periodically)
const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  MYR: 4.7,
  IDR: 16000,
  SGD: 1.35,
  GBP: 0.79,
  EUR: 0.92,
  AUD: 1.55,
  PHP: 58,
  INR: 83.5,
};

// Fetch exchange rates from API
async function fetchExchangeRates(): Promise<Record<string, number>> {
  // Check cache first
  if (cachedRates && Date.now() - cachedRates.lastUpdated < CACHE_DURATION) {
    return cachedRates.rates;
  }

  try {
    // Using a free exchange rate API (no key required)
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    
    if (!response.ok) {
      throw new Error('Failed to fetch exchange rates');
    }

    const data = await response.json();
    
    cachedRates = {
      rates: data.rates,
      lastUpdated: Date.now(),
    };

    return data.rates;
  } catch (error) {
    console.warn('[Pricing] Failed to fetch exchange rates, using fallback:', error);
    return FALLBACK_RATES;
  }
}

// Convert USD cents to local currency
export async function convertToLocalCurrency(
  usdCents: number,
  currency: string
): Promise<number> {
  if (currency === 'USD') {
    return usdCents;
  }

  const rates = await fetchExchangeRates();
  const rate = rates[currency] || FALLBACK_RATES[currency] || 1;
  
  return Math.round(usdCents * rate);
}

// Get formatted price for display
export function formatPrice(
  amountInCents: number,
  config: CountryConfig
): string {
  const amount = amountInCents / 100;
  
  // Special formatting for IDR (no decimals, thousands separator)
  if (config.currency === 'IDR') {
    return `${config.currencySymbol}${Math.round(amount).toLocaleString('id-ID')}`;
  }

  // Special formatting for INR
  if (config.currency === 'INR') {
    return `${config.currencySymbol}${Math.round(amount).toLocaleString('en-IN')}`;
  }

  // Standard formatting for other currencies
  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch (e) {
    // Fallback formatting
    return `${config.currencySymbol}${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
  }
}

// Round to friendly price points
function roundToFriendlyPrice(amountInCents: number, currency: string): number {
  const amount = amountInCents / 100;
  
  // Different rounding strategies per currency
  switch (currency) {
    case 'IDR':
      // Round to nearest 10,000
      return Math.round(amount / 10000) * 10000 * 100;
    case 'INR':
      // Round to nearest 50
      return Math.round(amount / 50) * 50 * 100;
    case 'PHP':
      // Round to nearest 50
      return Math.round(amount / 50) * 50 * 100;
    default:
      // Round to nearest .99
      const rounded = Math.round(amount);
      return (rounded - 0.01) * 100;
  }
}

export interface LocalizedPrice {
  amount: number; // In cents/smallest unit
  formatted: string;
  currency: string;
  currencySymbol: string;
}

// Get localized prices for a plan
export async function getLocalizedPrice(
  plan: 'basic' | 'expert',
  countryCode: string
): Promise<LocalizedPrice> {
  const config = getCountryConfig(countryCode);
  
  // Malaysia uses fixed MYR prices
  if (countryCode === 'MY') {
    const amount = MALAYSIA_PRICES_MYR[plan];
    return {
      amount,
      formatted: formatPrice(amount, config),
      currency: 'MYR',
      currencySymbol: 'RM',
    };
  }

  // International prices - convert from USD
  const basePrice = BASE_PRICES_USD[plan];
  const convertedAmount = await convertToLocalCurrency(basePrice, config.currency);
  const friendlyAmount = roundToFriendlyPrice(convertedAmount, config.currency);

  return {
    amount: friendlyAmount,
    formatted: formatPrice(friendlyAmount, config),
    currency: config.currency,
    currencySymbol: config.currencySymbol,
  };
}

// Get all plan prices for a country
export interface PlanPrices {
  basic: LocalizedPrice;
  expert: LocalizedPrice;
}

export async function getAllPlanPrices(countryCode: string): Promise<PlanPrices> {
  const [basic, expert] = await Promise.all([
    getLocalizedPrice('basic', countryCode),
    getLocalizedPrice('expert', countryCode),
  ]);

  return { basic, expert };
}
