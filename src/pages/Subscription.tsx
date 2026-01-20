import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles, Crown, Zap, ShieldCheck, Loader2, Globe, Info, Heart } from 'lucide-react';

// Payment URL validation for defense-in-depth security
function isValidToyyibPayUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname === 'toyyibpay.com' && parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidStripeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.hostname === 'checkout.stripe.com' && parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import TestimonialSection from '@/components/TestimonialSection';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useAuth } from '@/contexts/AuthContext';
import { useGeolocation, COUNTRY_CONFIGS } from '@/contexts/GeolocationContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase';
import { SUPPORT_EMAIL, getSupportCopy } from '@/config/support';
import { getAllPlanPrices, PlanPrices, LocalizedPrice } from '@/lib/pricing';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface PlanFeature {
  key: string;
  included: boolean;
}

interface Plan {
  id: 'free' | 'expert' | 'expert_plus';
  nameKey: string;
  descKey: string;
  helperKey: string;
  price: string;
  priceNote?: string;
  icon: React.ElementType;
  features: PlanFeature[];
  popular?: boolean;
  bestValue?: boolean;
  ctaKey: string;
}

// Only showing 'expert' and 'expert_plus' for new subscriptions
// Free plan shown for comparison, 'basic' plan is DEPRECATED (existing subscribers only)
const getPlans = (prices: PlanPrices | null, language: 'bm' | 'en'): Plan[] => [
  {
    id: 'free',
    nameKey: 'sub.freeName',
    descKey: 'sub.freeDesc',
    helperKey: 'sub.freeHelper',
    price: prices?.expert.currencySymbol ? `${prices.expert.currencySymbol}0` : 'RM0',
    icon: Sparkles,
    ctaKey: 'sub.tryFree',
    features: [
      { key: 'sub.feature.credits3', included: true },
      { key: 'sub.feature.basicTips', included: true },
      { key: 'sub.feature.games', included: true },
      { key: 'sub.feature.emergencyGuide', included: true },
      { key: 'sub.feature.noReports', included: true },
    ],
  },
  {
    id: 'expert',
    nameKey: 'sub.expertName',
    descKey: 'sub.expertDesc',
    helperKey: 'sub.expertHelper',
    price: prices?.expert.formatted || 'RM39',
    priceNote: language === 'bm' ? '/bulan' : '/month',
    icon: Crown,
    popular: true,
    ctaKey: 'sub.unlockExpert',
    features: [
      { key: 'sub.feature.chatUnlimited', included: true },
      { key: 'sub.feature.pdfReports', included: true },
      { key: 'sub.feature.patternInsights', included: true },
      { key: 'sub.feature.therapyAligned', included: true },
      { key: 'sub.feature.cloudSync', included: true },
      { key: 'sub.feature.priority', included: true },
    ],
  },
  {
    id: 'expert_plus',
    nameKey: 'sub.expertPlusName',
    descKey: 'sub.expertPlusDesc',
    helperKey: 'sub.expertPlusHelper',
    price: prices?.expert_plus.formatted || 'RM69',
    priceNote: language === 'bm' ? '/bulan' : '/month',
    icon: Crown,
    bestValue: true,
    ctaKey: 'sub.unlockExpertPlus',
    features: [
      { key: 'sub.feature.expertPlusAll', included: true },
      { key: 'sub.feature.imageUpload', included: true },
      { key: 'sub.feature.videoUpload', included: true },
      { key: 'sub.feature.situationAnalysis', included: true },
      { key: 'sub.feature.structuredResponse', included: true },
      { key: 'sub.feature.longerResponses', included: true },
    ],
  },
];

const Subscription: React.FC = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useApp();
  const { user: authUser } = useAuth();
  const { profile } = useFirestoreProfile();
  const { country, countryConfig, loading: geoLoading, updateCountry } = useGeolocation();
  const { toast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [prices, setPrices] = useState<PlanPrices | null>(null);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [showFairPricingModal, setShowFairPricingModal] = useState(false);
  const [countryJustChanged, setCountryJustChanged] = useState<string | null>(null);

  // Load prices based on country
  useEffect(() => {
    const loadPrices = async () => {
      if (!country) return;
      
      setLoadingPrices(true);
      try {
        const fetchedPrices = await getAllPlanPrices(country);
        setPrices(fetchedPrices);
      } catch (error) {
        console.error('Failed to load prices:', error);
      } finally {
        setLoadingPrices(false);
      }
    };

    loadPrices();
  }, [country]);

  const plans = getPlans(prices, language);

  // Country code to flag emoji mapping
  const getCountryFlag = (code: string): string => {
    const flags: Record<string, string> = {
      MY: '🇲🇾', SG: '🇸🇬', US: '🇺🇸', GB: '🇬🇧', AU: '🇦🇺', JP: '🇯🇵', KR: '🇰🇷', CA: '🇨🇦', NZ: '🇳🇿',
      DE: '🇩🇪', FR: '🇫🇷', NL: '🇳🇱', ES: '🇪🇸', IT: '🇮🇹', ID: '🇮🇩', TH: '🇹🇭', PH: '🇵🇭', VN: '🇻🇳',
      IN: '🇮🇳', PK: '🇵🇰', BD: '🇧🇩', BR: '🇧🇷', MX: '🇲🇽', TR: '🇹🇷', CN: '🇨🇳', HK: '🇭🇰', TW: '🇹🇼',
      CH: '🇨🇭', NO: '🇳🇴', SE: '🇸🇪', DK: '🇩🇰', PL: '🇵🇱', CZ: '🇨🇿', HU: '🇭🇺', RO: '🇷🇴',
      BE: '🇧🇪', AT: '🇦🇹', IE: '🇮🇪', PT: '🇵🇹', FI: '🇫🇮', GR: '🇬🇷', LU: '🇱🇺', LK: '🇱🇰', NP: '🇳🇵',
      NG: '🇳🇬', KE: '🇰🇪', GH: '🇬🇭', ZA: '🇿🇦', AR: '🇦🇷', CO: '🇨🇴', PE: '🇵🇪', CL: '🇨🇱',
    };
    return flags[code] || '🌍';
  };

  const handleCountryChange = async (newCountry: string) => {
    const success = await updateCountry(newCountry);
    if (success) {
      const countryName = COUNTRY_CONFIGS[newCountry]?.name || newCountry;
      const countryFlag = getCountryFlag(newCountry);
      setCountryJustChanged(`${countryFlag} ${countryName}`);
      // Auto-clear the feedback after 3 seconds
      setTimeout(() => setCountryJustChanged(null), 3000);
      toast({
        title: language === 'bm' ? 'Negara dikemaskini' : 'Country updated',
        description: `${t('sub.fairPricing.countryUpdated')} ${countryFlag} ${countryName}`,
      });
    }
  };

  // NOTE: 'basic' plan is DEPRECATED - only 'expert' and 'expert_plus' available for new subscriptions
  const handleSubscribe = async (planId: 'expert' | 'expert_plus') => {
    if (!authUser) {
      toast({
        title: language === 'bm' ? 'Sila log masuk' : 'Please log in',
        description: language === 'bm' ? 'Anda perlu log masuk untuk melanggan.' : 'You need to log in to subscribe.',
        variant: 'destructive',
      });
      navigate('/auth');
      return;
    }

    if (!authUser.email) {
      toast({
        title: language === 'bm' ? 'Email diperlukan' : 'Email required',
        description: language === 'bm' ? 'Akaun anda tiada email. Sila kemaskini profil.' : 'Your account has no email. Please update your profile.',
        variant: 'destructive',
      });
      return;
    }

    setLoadingPlan(planId);

    try {
      // Get fresh Firebase ID token
      const idToken = await auth.currentUser?.getIdToken(true);
      
      if (!idToken) {
        throw new Error('Failed to get authentication token');
      }

      // Determine payment provider based on country
      const paymentProvider = countryConfig.paymentProvider;

      if (paymentProvider === 'toyyibpay') {
        // Malaysia - use ToyyibPay
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-payment-url`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`,
            },
            body: JSON.stringify({ plan: planId }),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || (language === 'bm' 
            ? 'Gagal mendapatkan pautan pembayaran' 
            : 'Failed to get payment link'));
        }

        // Store plan info for payment success page
        localStorage.setItem('selectedPlan', planId);
        localStorage.setItem('paymentBillCode', data.billCode);
        localStorage.setItem('paymentUserId', authUser.uid);
        localStorage.setItem('paymentProvider', 'toyyibpay');
        
        console.log(`[Subscribe] Redirecting to ToyyibPay: ${data.billCode} for plan: ${planId}`);
        
        // Validate payment URL before redirect (defense-in-depth)
        if (!isValidToyyibPayUrl(data.paymentUrl)) {
          throw new Error(language === 'bm' 
            ? 'URL pembayaran tidak sah' 
            : 'Invalid payment URL received');
        }
        
        // Redirect to ToyyibPay payment page
        window.location.href = data.paymentUrl;
      } else {
        // International - use Stripe
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-stripe-checkout`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              plan: planId,
              currency: countryConfig.currency,
              country: country,
              successUrl: `${window.location.origin}/payment-success?provider=stripe`,
              cancelUrl: `${window.location.origin}/subscription`,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || (language === 'bm' 
            ? 'Gagal memulakan pembayaran' 
            : 'Failed to initiate payment'));
        }

        // Store plan info for payment success page
        localStorage.setItem('selectedPlan', planId);
        localStorage.setItem('paymentSessionId', data.sessionId);
        localStorage.setItem('paymentUserId', authUser.uid);
        localStorage.setItem('paymentProvider', 'stripe');
        
        console.log(`[Subscribe] Redirecting to Stripe checkout: ${data.sessionId} for plan: ${planId}`);
        
        // Validate checkout URL before redirect (defense-in-depth)
        if (!isValidStripeUrl(data.checkoutUrl)) {
          throw new Error(language === 'bm' 
            ? 'URL pembayaran tidak sah' 
            : 'Invalid payment URL received');
        }
        
        // Redirect to Stripe Checkout
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: language === 'bm' ? 'Ralat Pembayaran' : 'Payment Error',
        description: error instanceof Error 
          ? error.message 
          : (language === 'bm' 
            ? `Gagal memulakan pembayaran. ${getSupportCopy('bm').persistentIssue}`
            : `Failed to initiate payment. ${getSupportCopy('en').persistentIssue}`),
        variant: 'destructive',
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlan = profile.subscription || 'free';
  const isLoading = geoLoading || loadingPrices;

  return (
    <div className="min-h-screen pb-8 px-4 pt-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="flex-shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground">{t('sub.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('sub.subtitle')}</p>
        </div>
        
        {/* Country Selector */}
        <Select value={country || 'MY'} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-auto gap-2">
            <Globe className="w-4 h-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(COUNTRY_CONFIGS).map(([code, config]) => (
              <SelectItem key={code} value={code}>
                {config.name} ({config.currencySymbol})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mimi Illustration - Animated & Waving */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          <MimiAvatar size="xl" mood="waving" animated />
          {/* Welcome text bubble */}
          <div className="absolute -right-2 top-0 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-soft animate-fade-in text-xs font-medium text-foreground"
               style={{ animationDelay: '300ms' }}>
            {language === 'bm' ? 'Hai! 👋' : 'Hi! 👋'}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {/* Plans */}
      {!isLoading && (
        <>
          <div className="space-y-4">
            {plans.map((plan, index) => {
              const Icon = plan.icon;
              const isCurrent = currentPlan === plan.id;
              const isLoading = loadingPlan === plan.id;
              const isHighlighted = plan.popular || plan.bestValue;
              
              return (
                <Card
                  key={plan.id}
                  variant={isHighlighted ? 'mimi' : 'elevated'}
                  className={cn(
                    "relative overflow-hidden animate-slide-up card-hover cursor-pointer",
                    "transition-all duration-500 ease-out",
                    "hover:shadow-elevated hover:-translate-y-1",
                    isCurrent && "ring-2 ring-primary",
                    isHighlighted && "scale-[1.02] hover:scale-[1.03]",
                    plan.id === 'free' && "bg-gradient-to-br from-background to-muted/30",
                    plan.id === 'expert' && "bg-gradient-to-br from-amber-50/50 to-background dark:from-amber-900/10"
                  )}
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  {/* Badge with pulse animation */}
                  {plan.popular && (
                    <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-xl animate-pulse-gentle">
                      {t('sub.popular')}
                    </div>
                  )}
                  {plan.bestValue && (
                    <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl animate-pulse-gentle">
                      {t('sub.bestValue')}
                    </div>
                  )}
                  
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300",
                        "group-hover:scale-110",
                        plan.popular ? "bg-primary/20" : plan.bestValue ? "bg-amber-500/20" : "bg-muted"
                      )}>
                        <Icon className={cn(
                          "w-6 h-6 transition-transform duration-500",
                          plan.popular ? "text-primary" : plan.bestValue ? "text-amber-500" : "text-muted-foreground"
                        )} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg transition-colors duration-300">{t(plan.nameKey)}</CardTitle>
                        <CardDescription>{t(plan.descKey)}</CardDescription>
                      </div>
                      <div className="text-right">
                        <span className={cn(
                          "text-2xl font-bold transition-all duration-300",
                          plan.bestValue ? "text-amber-600 dark:text-amber-400" : "text-foreground"
                        )}>
                          {plan.price}
                        </span>
                        {plan.priceNote ? (
                          <span className="text-[10px] text-muted-foreground block">{plan.priceNote}</span>
                        ) : (
                          <span className="text-xs text-muted-foreground block">{t('sub.perMonth')}</span>
                        )}
                        {/* Subtle "adjusted for you" note on paid plans for non-MY */}
                        {plan.id !== 'free' && country !== 'MY' && prices?.incomeMultiplier && prices.incomeMultiplier < 1.0 && (
                          <span className="text-[9px] text-primary/70 block mt-0.5">
                            ✓ {language === 'bm' ? 'diselaraskan' : 'adjusted for you'}
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    {/* Features with staggered animation */}
                    <div className="space-y-2 mb-4">
                      {plan.features.map(({ key, included }, featureIndex) => (
                        <div 
                          key={key} 
                          className="flex items-center gap-2 animate-fade-in"
                          style={{ animationDelay: `${(index * 150) + (featureIndex * 50)}ms` }}
                        >
                          <div className={cn(
                            "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0",
                            "transition-all duration-300",
                            included ? (plan.bestValue ? "bg-amber-500/20" : "bg-primary/20") : "bg-muted"
                          )}>
                            {included ? (
                              <Check className={cn(
                                "w-3 h-3 transition-transform duration-300",
                                plan.bestValue ? "text-amber-500" : "text-primary"
                              )} />
                            ) : (
                              <span className="w-1.5 h-0.5 bg-muted-foreground rounded" />
                            )}
                          </div>
                          <span className={cn(
                            "text-sm transition-colors duration-300",
                            included ? "text-foreground" : "text-muted-foreground line-through"
                          )}>
                            {t(key)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Helper text */}
                    <p className="text-xs text-muted-foreground mb-4 italic animate-fade-in" 
                       style={{ animationDelay: `${(index * 150) + 300}ms` }}>
                      {t(plan.helperKey)}
                    </p>
                    
                    {/* Action Button with hover effect */}
                    {isCurrent ? (
                      <Button
                        variant="outline"
                        className="w-full transition-all duration-300"
                        disabled
                      >
                        {t('sub.current')}
                      </Button>
                    ) : plan.id === 'free' ? (
                      <Button
                        variant="secondary"
                        className="w-full transition-all duration-300"
                        disabled
                      >
                        {t('sub.tryFree')}
                      </Button>
                    ) : (
                      <Button
                        variant={plan.popular ? 'mimi' : 'default'}
                        className={cn(
                          "w-full gap-2 transition-all duration-300",
                          "hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]",
                          plan.bestValue && "bg-amber-500 hover:bg-amber-600 text-white"
                        )}
                        onClick={() => handleSubscribe(plan.id as 'expert' | 'expert_plus')}
                        disabled={isLoading || loadingPlan !== null}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {language === 'bm' ? 'Memproses...' : 'Processing...'}
                          </>
                        ) : (
                          t(plan.ctaKey)
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Tax Disclaimer Note */}
          <div className="mt-4 px-2 text-center animate-fade-in" style={{ animationDelay: '400ms' }}>
            <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
              {language === 'bm' 
                ? 'Harga yang ditunjukkan tidak termasuk cukai tempatan. VAT, GST, atau cukai jualan akan dikira secara automatik semasa pembayaran berdasarkan negara anda.'
                : 'Prices shown exclude local taxes. Applicable VAT, GST, or sales tax will be calculated automatically at checkout based on your country.'
              }
            </p>
          </div>
        </>
      )}

      {/* Country Change Confirmation - Inline subtle feedback */}
      {countryJustChanged && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-primary/90 text-primary-foreground text-sm px-4 py-2 rounded-full shadow-lg backdrop-blur-sm">
            {t('sub.fairPricing.countryUpdated')} {countryJustChanged}
          </div>
        </div>
      )}

      {/* Testimonial Section - Investor Ready */}
      <TestimonialSection />

      {/* Safety Disclaimer with animation */}
      <Card className="border-primary/20 bg-primary/5 animate-fade-in transition-all duration-500 hover:shadow-soft"
            style={{ animationDelay: '500ms' }}>
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 animate-breathe">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-foreground mb-1">
                {t('sub.safety.title')}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t('sub.safety.desc')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fair Pricing Notice - Gentle and subtle for non-Malaysia */}
      {prices && country !== 'MY' && (
        <Card className="border-muted bg-muted/30 animate-fade-in transition-all duration-500"
              style={{ animationDelay: '450ms' }}>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Heart className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t('sub.fairPricing.adjusted')}
                </p>
                {/* Why this price? link - opens gentle modal */}
                <button
                  onClick={() => setShowFairPricingModal(true)}
                  className="inline-flex items-center gap-1 text-xs text-primary/80 hover:text-primary mt-1.5 transition-colors"
                >
                  <Info className="w-3 h-3" />
                  {t('sub.fairPricing.whyLink')}
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Fair Pricing Modal - Gentle, no tier exposure */}
      <Dialog open={showFairPricingModal} onOpenChange={setShowFairPricingModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Heart className="w-5 h-5 text-primary" />
              {t('sub.fairPricing.whyTitle')}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed pt-2">
              {t('sub.fairPricing.whyDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="pt-2">
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => setShowFairPricingModal(false)}
            >
              {language === 'bm' ? 'Faham' : 'Got it'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer note - Payment provider info + Tax note */}
      <div className="text-center mt-6 px-4 space-y-2">
        <p className="text-xs text-muted-foreground">
          {countryConfig.paymentProvider === 'toyyibpay' ? (
            language === 'bm' 
              ? 'Pembayaran selamat melalui ToyyibPay (FPX).'
              : 'Secure payment via ToyyibPay (FPX).'
          ) : (
            language === 'bm' 
              ? 'Pembayaran selamat melalui Stripe.'
              : 'Secure payment via Stripe.'
          )}
        </p>
        
        {/* Gateway-specific tax/charge notes */}
        <p className="text-[10px] text-muted-foreground/70">
          {countryConfig.paymentProvider === 'toyyibpay' ? (
            language === 'bm' 
              ? 'Caj tambahan, jika ada, tertakluk kepada polisi bank atau penyedia pembayaran.'
              : 'Additional charges, if any, are subject to bank or payment provider policies.'
          ) : (
            language === 'bm' 
              ? 'Cukai tempatan (seperti VAT atau cukai jualan) mungkin dikenakan dan dikira secara automatik berdasarkan lokasi anda.'
              : 'Local taxes (such as VAT or sales tax) may apply and are calculated automatically based on your location.'
          )}
        </p>
        
        {/* Quality reassurance line */}
        <p className="text-[10px] text-muted-foreground/60 mt-3 flex items-center justify-center gap-1">
          <Heart className="w-3 h-3" />
          {t('sub.fairPricing.qualityNote')}
        </p>
      </div>

      {/* Payment provider logo */}
      <div className="flex justify-center mt-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-xs">Powered by</span>
          <span className="font-semibold text-sm">
            {countryConfig.paymentProvider === 'toyyibpay' ? 'ToyyibPay' : 'Stripe'}
          </span>
        </div>
      </div>

      {/* Legal links */}
      <div className="flex items-center justify-center gap-3 mt-4 mb-8 text-[10px] text-muted-foreground/70">
        <Link to="/terms" className="hover:text-primary transition-colors">
          {language === 'bm' ? 'Terma' : 'Terms'}
        </Link>
        <span>•</span>
        <Link to="/privacy" className="hover:text-primary transition-colors">
          {language === 'bm' ? 'Privasi' : 'Privacy'}
        </Link>
      </div>
    </div>
  );
};

export default Subscription;
