// Subscription plan utilities - Single source of truth for plan logic

/**
 * Plan capability flags - defines what each plan can and cannot do
 */
export interface PlanCapabilities {
  textChat: boolean;
  imageUpload: boolean;
  videoUpload: boolean;
  deepAnalysis: boolean;
  weeklyReports: boolean;
  unlimitedCredits: boolean;
  educationalContent: boolean;
  emotionalSupport: boolean;
  articleReferences: boolean;
  routineGuidance: boolean;
}

/**
 * Plan capabilities by subscription tier
 * MIMI EXPERT (RM39/month):
 * - Text-based chat only
 * - Educational guidance & emotional support
 * - Reference to articles, modules, and routines
 * - NO image upload
 * - NO video upload
 * - NO deep multi-step analysis
 */
export const PLAN_CAPABILITIES: Record<string, PlanCapabilities> = {
  free: {
    textChat: true,
    imageUpload: false,
    videoUpload: false,
    deepAnalysis: false,
    weeklyReports: false,
    unlimitedCredits: false,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: false,
  },
  basic: {
    // DEPRECATED: kept for existing users
    textChat: true,
    imageUpload: false,
    videoUpload: false,
    deepAnalysis: false,
    weeklyReports: false,
    unlimitedCredits: false,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: true,
  },
  expert: {
    textChat: true,
    imageUpload: false,        // BLOCKED: No image upload
    videoUpload: false,        // BLOCKED: No video upload
    deepAnalysis: false,       // BLOCKED: No deep multi-step analysis
    weeklyReports: true,
    unlimitedCredits: true,
    educationalContent: true,
    emotionalSupport: true,
    articleReferences: true,
    routineGuidance: true,
  },
};

/**
 * Get capabilities for a plan
 */
export const getPlanCapabilities = (plan: string | undefined | null): PlanCapabilities => {
  if (!plan) return PLAN_CAPABILITIES.free;
  const normalizedPlan = plan.toLowerCase();
  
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
const UNLIMITED_PLANS = ['expert', 'unlimited', 'pro'] as const;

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
      bm: 'Muat naik gambar tidak disokong pada masa ini', 
      en: 'Image upload is not supported at this time' 
    },
    videoUpload: { 
      bm: 'Muat naik video tidak disokong pada masa ini', 
      en: 'Video upload is not supported at this time' 
    },
    deepAnalysis: { 
      bm: 'Analisis mendalam tidak tersedia pada pelan ini', 
      en: 'Deep analysis is not available on this plan' 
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
  };
  return messages[feature][language];
};
