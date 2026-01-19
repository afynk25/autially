// Subscription plan utilities - Single source of truth for plan logic

/**
 * Plan capability flags - defines what each plan can and cannot do
 */
export interface PlanCapabilities {
  textChat: boolean;
  imageUpload: boolean;
  videoUpload: boolean;
  deepAnalysis: boolean;
  situationAnalysis: boolean;
  weeklyReports: boolean;
  unlimitedCredits: boolean;
  educationalContent: boolean;
  emotionalSupport: boolean;
  articleReferences: boolean;
  routineGuidance: boolean;
  structuredResponses: boolean;
  longerResponses: boolean;
}

/**
 * Plan capabilities by subscription tier
 * 
 * MIMI EXPERT (RM39/month):
 * - Text-based chat only
 * - Educational guidance & emotional support
 * - Reference to articles, modules, and routines
 * - NO image upload
 * - NO video upload
 * - NO deep multi-step analysis
 * 
 * MIMI EXPERT PLUS (RM69/month):
 * - Everything in Mimi Expert
 * - Image upload support
 * - Short video upload support
 * - Situation-based analysis
 * - Structured responses (What's happening, What to do, What to observe)
 * - Longer, more empathetic responses
 */
export const PLAN_CAPABILITIES: Record<string, PlanCapabilities> = {
  free: {
    textChat: true,
    imageUpload: false,
    videoUpload: false,
    deepAnalysis: false,
    situationAnalysis: false,
    weeklyReports: false,
    unlimitedCredits: false,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: false,
    structuredResponses: false,
    longerResponses: false,
  },
  basic: {
    // DEPRECATED: kept for existing users
    textChat: true,
    imageUpload: false,
    videoUpload: false,
    deepAnalysis: false,
    situationAnalysis: false,
    weeklyReports: false,
    unlimitedCredits: false,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: true,
    structuredResponses: false,
    longerResponses: false,
  },
  expert: {
    textChat: true,
    imageUpload: false,        // BLOCKED: No image upload
    videoUpload: false,        // BLOCKED: No video upload
    deepAnalysis: false,       // BLOCKED: No deep multi-step analysis
    situationAnalysis: false,
    weeklyReports: true,
    unlimitedCredits: true,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: true,
    structuredResponses: false,
    longerResponses: false,
  },
  expert_plus: {
    textChat: true,
    imageUpload: true,         // ✅ Image upload support
    videoUpload: true,         // ✅ Short video upload support
    deepAnalysis: false,       // Still no medical diagnosis
    situationAnalysis: true,   // ✅ Situation-based analysis
    weeklyReports: true,
    unlimitedCredits: true,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: true,
    structuredResponses: true, // ✅ Structured responses
    longerResponses: true,     // ✅ Longer, more empathetic responses
  },
};

/**
 * Get capabilities for a plan
 */
export const getPlanCapabilities = (plan: string | undefined | null): PlanCapabilities => {
  if (!plan) return PLAN_CAPABILITIES.free;
  const normalizedPlan = plan.toLowerCase();
  
  if (normalizedPlan.includes('expert_plus') || normalizedPlan.includes('expertplus')) {
    return PLAN_CAPABILITIES.expert_plus;
  }
  if (normalizedPlan.includes('expert') || normalizedPlan.includes('unlimited') || normalizedPlan.includes('pro')) {
    return PLAN_CAPABILITIES.expert;
  }
  if (normalizedPlan.includes('basic')) {
    return PLAN_CAPABILITIES.basic;
  }
  return PLAN_CAPABILITIES.free;
};

/**
 * Check if a feature is allowed for a plan
 */
export const isFeatureAllowed = (
  plan: string | undefined | null, 
  feature: keyof PlanCapabilities
): boolean => {
  const capabilities = getPlanCapabilities(plan);
  return capabilities[feature];
};

/**
 * Plans that have unlimited access (no credit limits)
 * Add any future unlimited plans here
 */
const UNLIMITED_PLANS = ['expert', 'expert_plus', 'unlimited', 'pro'] as const;

/**
 * Check if a subscription plan has unlimited access
 * This bypasses all credit logic
 */
export const isUnlimitedPlan = (plan: string | undefined | null): boolean => {
  if (!plan) return false;
  const normalizedPlan = plan.toLowerCase();
  return UNLIMITED_PLANS.some(p => normalizedPlan.includes(p));
};

/**
 * Check if credits should be shown for a plan
 * Credits are only shown for limited plans (free, basic)
 */
export const shouldShowCredits = (plan: string | undefined | null): boolean => {
  return !isUnlimitedPlan(plan);
};

/**
 * Get display label for unlimited access
 */
export const getUnlimitedLabel = (language: 'bm' | 'en' = 'bm'): { primary: string; secondary: string } => {
  return {
    primary: language === 'bm' ? 'Akses Tanpa Had' : 'Unlimited Access',
    secondary: language === 'bm' ? 'Mimi Expert aktif' : 'Mimi Expert active',
  };
};

/**
 * Get restriction messages for blocked features
 */
export const getFeatureBlockedMessage = (
  feature: keyof PlanCapabilities,
  language: 'bm' | 'en' = 'bm'
): string => {
  const messages: Record<keyof PlanCapabilities, { bm: string; en: string }> = {
    textChat: { bm: 'Chat teks tidak tersedia', en: 'Text chat not available' },
    imageUpload: { 
      bm: 'Muat naik gambar memerlukan Mimi Expert Plus', 
      en: 'Image upload requires Mimi Expert Plus' 
    },
    videoUpload: { 
      bm: 'Muat naik video memerlukan Mimi Expert Plus', 
      en: 'Video upload requires Mimi Expert Plus' 
    },
    deepAnalysis: { 
      bm: 'Analisis mendalam tidak tersedia pada pelan ini', 
      en: 'Deep analysis is not available on this plan' 
    },
    situationAnalysis: {
      bm: 'Analisis situasi memerlukan Mimi Expert Plus',
      en: 'Situation analysis requires Mimi Expert Plus'
    },
    weeklyReports: { 
      bm: 'Laporan mingguan memerlukan Mimi Expert', 
      en: 'Weekly reports require Mimi Expert' 
    },
    unlimitedCredits: { 
      bm: 'Kredit tanpa had memerlukan Mimi Expert', 
      en: 'Unlimited credits require Mimi Expert' 
    },
    educationalContent: { bm: 'Kandungan pendidikan tidak tersedia', en: 'Educational content not available' },
    emotionalSupport: { bm: 'Sokongan emosi tidak tersedia', en: 'Emotional support not available' },
    articleReferences: { bm: 'Rujukan artikel tidak tersedia', en: 'Article references not available' },
    routineGuidance: { bm: 'Panduan rutin tidak tersedia', en: 'Routine guidance not available' },
    structuredResponses: {
      bm: 'Respons berstruktur memerlukan Mimi Expert Plus',
      en: 'Structured responses require Mimi Expert Plus'
    },
    longerResponses: {
      bm: 'Respons lebih panjang memerlukan Mimi Expert Plus',
      en: 'Longer responses require Mimi Expert Plus'
    },
  };
  return messages[feature][language];
};
