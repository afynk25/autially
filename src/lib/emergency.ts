/**
 * Emergency number mapping for country-specific emergency services
 * 
 * This utility provides country-specific emergency numbers for the Mimi chat
 * emergency protocol. It does NOT affect billing or pricing logic.
 */

// Country code to emergency number mapping
export const EMERGENCY_NUMBERS: Record<string, string> = {
  // Asia Pacific
  MY: '999',      // Malaysia
  SG: '995',      // Singapore
  AU: '000',      // Australia
  NZ: '111',      // New Zealand
  JP: '119',      // Japan
  KR: '119',      // South Korea
  IN: '112',      // India
  ID: '112',      // Indonesia
  TH: '1669',     // Thailand
  PH: '911',      // Philippines
  VN: '115',      // Vietnam
  HK: '999',      // Hong Kong
  TW: '119',      // Taiwan
  
  // Americas
  US: '911',      // United States
  CA: '911',      // Canada
  MX: '911',      // Mexico
  BR: '192',      // Brazil
  
  // Europe
  GB: '999',      // United Kingdom
  IE: '999',      // Ireland
  
  // EU countries use 112
  DE: '112',      // Germany
  FR: '112',      // France (also 15 for SAMU)
  ES: '112',      // Spain
  IT: '112',      // Italy
  NL: '112',      // Netherlands
  BE: '112',      // Belgium
  AT: '112',      // Austria
  PT: '112',      // Portugal
  FI: '112',      // Finland
  GR: '112',      // Greece
  LU: '112',      // Luxembourg
  SK: '112',      // Slovakia
  SI: '112',      // Slovenia
  EE: '112',      // Estonia
  LV: '112',      // Latvia
  LT: '112',      // Lithuania
  CY: '112',      // Cyprus
  MT: '112',      // Malta
  HR: '112',      // Croatia
  CH: '112',      // Switzerland
  NO: '113',      // Norway
  SE: '112',      // Sweden
  DK: '112',      // Denmark
  IS: '112',      // Iceland
  PL: '112',      // Poland
  CZ: '112',      // Czech Republic
  HU: '112',      // Hungary
  RO: '112',      // Romania
  
  // Middle East & Africa
  TR: '112',      // Turkey
  ZA: '10111',    // South Africa
  NG: '112',      // Nigeria
  KE: '999',      // Kenya
};

// Default emergency number for unknown countries (EU standard)
const DEFAULT_EMERGENCY_NUMBER = '112';

/**
 * Get emergency number for a country code
 * @param countryCode - ISO 3166-1 alpha-2 country code (e.g., 'MY', 'US')
 * @returns Emergency number string (e.g., '999', '911')
 */
export function getEmergencyNumber(countryCode: string | null | undefined): string {
  if (!countryCode) return DEFAULT_EMERGENCY_NUMBER;
  const upperCode = countryCode.toUpperCase();
  return EMERGENCY_NUMBERS[upperCode] || DEFAULT_EMERGENCY_NUMBER;
}

/**
 * Get emergency number with country name for display
 * @param countryCode - ISO 3166-1 alpha-2 country code
 * @returns Object with number and formatted display string
 */
export function getEmergencyInfo(countryCode: string | null | undefined): {
  number: string;
  telLink: string;
  displayBM: string;
  displayEN: string;
} {
  const number = getEmergencyNumber(countryCode);
  return {
    number,
    telLink: `tel:${number}`,
    displayBM: `Hubungi ${number}`,
    displayEN: `Call ${number}`,
  };
}

/**
 * Check if a country uses 112 (EU standard)
 */
export function usesEU112(countryCode: string | null | undefined): boolean {
  if (!countryCode) return true;
  return getEmergencyNumber(countryCode) === '112';
}
