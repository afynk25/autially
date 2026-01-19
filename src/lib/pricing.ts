import { 
  CountryConfig, 
  getCountryConfig, 
  getCurrencyForCountry, 
  getCurrencySymbol,
  getIncomeTier,
  getIncomeMultiplier,
  IncomeTier,
  INCOME_TIER_MULTIPLIERS,
} from '@/contexts/GeolocationContext';

// BASE PRICES IN MYR (cents) - This is the source of truth
// All other currencies are converted FROM these values
// PPP adjustments are applied BEFORE currency conversion
// NOTE: 'basic' is DEPRECATED but kept for existing subscribers
export const BASE_PRICES_MYR = {
  basic: 1900,       // RM19 - DEPRECATED: kept for existing users only
  expert: 3900,      // RM39
  expert_plus: 6900, // RM69
};

// Exchange rates cache (daily update)
interface ExchangeRates {
  rates: Record<string, number>;
  lastUpdated: number;
}

let cachedRates: ExchangeRates | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Fallback exchange rates FROM MYR (1 MYR = X foreign currency)
// EUR is included for EU countries - never fallback to USD for EU
const FALLBACK_RATES_FROM_MYR: Record<string, number> = {
  MYR: 1,
  USD: 0.21,      // 1 MYR ≈ 0.21 USD
  SGD: 0.29,      // 1 MYR ≈ 0.29 SGD
  GBP: 0.17,      // 1 MYR ≈ 0.17 GBP
  EUR: 0.20,      // 1 MYR ≈ 0.20 EUR
  AUD: 0.33,      // 1 MYR ≈ 0.33 AUD
  IDR: 3400,      // 1 MYR ≈ 3400 IDR
  PHP: 12.3,      // 1 MYR ≈ 12.3 PHP
  INR: 17.8,      // 1 MYR ≈ 17.8 INR
  CHF: 0.19,      // 1 MYR ≈ 0.19 CHF
  NOK: 2.3,       // 1 MYR ≈ 2.3 NOK
  SEK: 2.2,       // 1 MYR ≈ 2.2 SEK
  DKK: 1.5,       // 1 MYR ≈ 1.5 DKK
  PLN: 0.85,      // 1 MYR ≈ 0.85 PLN
  CZK: 4.9,       // 1 MYR ≈ 4.9 CZK
  HUF: 77,        // 1 MYR ≈ 77 HUF
  NZD: 0.35,      // 1 MYR ≈ 0.35 NZD
  JPY: 32,        // 1 MYR ≈ 32 JPY
  KRW: 290,       // 1 MYR ≈ 290 KRW
  THB: 7.5,       // 1 MYR ≈ 7.5 THB
  CAD: 0.29,      // 1 MYR ≈ 0.29 CAD
};

// Fetch exchange rates from API (base: MYR)
async function fetchExchangeRates(): Promise<Record<string, number>> {
  // Check cache first
  if (cachedRates && Date.now() - cachedRates.lastUpdated < CACHE_DURATION) {
    return cachedRates.rates;
  }

  try {
    // Using exchangerate-api with MYR as base
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/MYR');
    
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
    return FALLBACK_RATES_FROM_MYR;
  }
}

// Convert MYR cents to local currency cents
export async function convertFromMYR(
  myrCents: number,
  targetCurrency: string
): Promise<number> {
  if (targetCurrency === 'MYR') {
    return myrCents;
  }

  const rates = await fetchExchangeRates();
  const rate = rates[targetCurrency] || FALLBACK_RATES_FROM_MYR[targetCurrency] || 1;
  
  return Math.round(myrCents * rate);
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
    case 'MYR':
      // MYR is the base - no rounding needed
      return amountInCents;
    case 'IDR':
      // Round to nearest 5,000
      return Math.round(amount / 5000) * 5000 * 100;
    case 'INR':
      // Round to nearest 10
      return Math.round(amount / 10) * 10 * 100;
    case 'PHP':
      // Round to nearest 10
      return Math.round(amount / 10) * 10 * 100;
    case 'USD':
    case 'SGD':
    case 'AUD':
      // Round to nearest .99 or whole number
      const rounded = Math.round(amount);
      if (rounded >= 5) {
        return (rounded - 0.01) * 100; // e.g., 4.99
      }
      return rounded * 100;
    case 'GBP':
    case 'EUR':
      // Round to nearest .99
      const roundedEU = Math.round(amount);
      return (roundedEU > 0 ? roundedEU - 0.01 : roundedEU) * 100;
    default:
      // Default: round to nearest whole number
      return Math.round(amount) * 100;
  }
}

export interface LocalizedPrice {
  amount: number; // In cents/smallest unit
  formatted: string;
  currency: string;
  currencySymbol: string;
  incomeTier: IncomeTier;
  incomeMultiplier: number;
  originalMYR: number; // Original base price before PPP
  adjustedMYR: number; // PPP-adjusted MYR price before conversion
}

// Get localized prices for a plan with PPP adjustment
export async function getLocalizedPrice(
  plan: 'basic' | 'expert' | 'expert_plus',
  countryCode: string
): Promise<LocalizedPrice> {
  const config = getCountryConfig(countryCode);
  const basePriceMYR = BASE_PRICES_MYR[plan];
  const incomeTier = config.incomeTier;
  const incomeMultiplier = INCOME_TIER_MULTIPLIERS[incomeTier];
  
  // Malaysia uses fixed MYR prices (NO PPP adjustment for MY)
  if (countryCode === 'MY' || config.currency === 'MYR') {
    return {
      amount: basePriceMYR,
      formatted: formatPrice(basePriceMYR, config),
      currency: 'MYR',
      currencySymbol: 'RM',
      incomeTier: 'A',
      incomeMultiplier: 1.0,
      originalMYR: basePriceMYR,
      adjustedMYR: basePriceMYR,
    };
  }

  // Apply PPP adjustment: baseMYR × incomeMultiplier
  const adjustedMYR = Math.round(basePriceMYR * incomeMultiplier);
  
  // Convert PPP-adjusted MYR to local currency
  const convertedAmount = await convertFromMYR(adjustedMYR, config.currency);
  const friendlyAmount = roundToFriendlyPrice(convertedAmount, config.currency);

  console.log(`[PPP] ${countryCode}: Tier ${incomeTier} (×${incomeMultiplier}) → MYR${basePriceMYR/100} → MYR${adjustedMYR/100} → ${config.currency}${friendlyAmount/100}`);

  return {
    amount: friendlyAmount,
    formatted: formatPrice(friendlyAmount, config),
    currency: config.currency,
    currencySymbol: config.currencySymbol,
    incomeTier,
    incomeMultiplier,
    originalMYR: basePriceMYR,
    adjustedMYR,
  };
}

// Get all plan prices for a country
export interface PlanPrices {
  basic: LocalizedPrice;
  expert: LocalizedPrice;
  expert_plus: LocalizedPrice;
  incomeTier: IncomeTier;
  incomeMultiplier: number;
}

export async function getAllPlanPrices(countryCode: string): Promise<PlanPrices> {
  const [basic, expert, expert_plus] = await Promise.all([
    getLocalizedPrice('basic', countryCode),
    getLocalizedPrice('expert', countryCode),
    getLocalizedPrice('expert_plus', countryCode),
  ]);

  return { 
    basic, 
    expert,
    expert_plus,
    incomeTier: basic.incomeTier,
    incomeMultiplier: basic.incomeMultiplier,
  };
}
