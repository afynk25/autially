// Subscription plan utilities - Single source of truth for plan logic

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
