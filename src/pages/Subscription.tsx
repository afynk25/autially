import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles, Crown, Zap, Loader2, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import TestimonialSection from '@/components/TestimonialSection';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface PlanFeature {
  key: string;
  included: boolean;
}

interface Plan {
  id: 'free' | 'basic' | 'expert';
  nameKey: string;
  descKey: string;
  helperKey: string;
  price: string;
  icon: React.ElementType;
  features: PlanFeature[];
  popular?: boolean;
  bestValue?: boolean;
  ctaKey: string;
}

const plans: Plan[] = [
  {
    id: 'free',
    nameKey: 'sub.freeName',
    descKey: 'sub.freeDesc',
    helperKey: 'sub.freeHelper',
    price: 'RM0',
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
    id: 'basic',
    nameKey: 'sub.basicName',
    descKey: 'sub.basicDesc',
    helperKey: 'sub.basicHelper',
    price: 'RM19',
    icon: Zap,
    popular: true,
    ctaKey: 'sub.upgradeBasic',
    features: [
      { key: 'sub.feature.credits20', included: true },
      { key: 'sub.feature.dailyGuidance', included: true },
      { key: 'sub.feature.weeklySummary', included: true },
      { key: 'sub.feature.bilingualAI', included: true },
      { key: 'sub.feature.safeDiscussion', included: true },
    ],
  },
  {
    id: 'expert',
    nameKey: 'sub.expertName',
    descKey: 'sub.expertDesc',
    helperKey: 'sub.expertHelper',
    price: 'RM39',
    icon: Crown,
    bestValue: true,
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
];

const Subscription: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, language } = useLanguage();
  const { user } = useApp();
  const { user: authUser } = useAuth();
  const { profile, updateSubscription } = useFirestoreProfile();
  const { toast } = useToast();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const hasVerified = useRef(false);

  const handleSubscribe = async (planId: 'basic' | 'expert') => {
    if (!authUser) {
      toast({
        title: language === 'bm' ? 'Sila log masuk' : 'Please log in',
        description: language === 'bm' ? 'Anda perlu log masuk untuk melanggan.' : 'You need to log in to subscribe.',
        variant: 'destructive',
      });
      return;
    }

    setLoadingPlan(planId);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/toyyibpay-create-bill`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            plan: planId,
            userId: authUser.uid,
            userName: profile.parent?.name || authUser.displayName || 'User',
            userEmail: authUser.email || '',
            userPhone: profile.parent?.phone || '',
            returnUrl: `${window.location.origin}/subscription?payment=success`,
          }),
        }
      );

      const data = await response.json();

      if (data.success && data.paymentUrl) {
        // Redirect to ToyyibPay payment page
        window.location.href = data.paymentUrl;
      } else {
        throw new Error(data.error || 'Failed to create payment');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: language === 'bm' ? 'Ralat Pembayaran' : 'Payment Error',
        description: language === 'bm' 
          ? 'Gagal memulakan pembayaran. Sila cuba lagi.'
          : 'Failed to initiate payment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  // Verify payment and update Firebase subscription
  useEffect(() => {
    const verifyAndUpdateSubscription = async () => {
      const paymentStatus = searchParams.get('payment');
      const status = searchParams.get('status_id');
      const billCode = searchParams.get('billcode');
      const orderRef = searchParams.get('order_id');

      // Prevent double verification
      if (hasVerified.current) return;

      // Check if payment was successful
      if ((paymentStatus === 'success' || status === '1') && billCode && authUser) {
        hasVerified.current = true;
        setVerifyingPayment(true);

        try {
          // Parse plan from order reference (format: userId_plan_timestamp)
          let plan: 'basic' | 'expert' | null = null;
          if (orderRef) {
            const parts = orderRef.split('_');
            if (parts.length >= 2) {
              plan = parts[1] as 'basic' | 'expert';
            }
          }

          // Verify payment with ToyyibPay API
          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-payment`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                billCode,
                userId: authUser.uid,
                plan: plan || 'basic',
              }),
            }
          );

          const data = await response.json();

          if (data.success && data.verified) {
            // Update Firebase subscription
            const subscriptionPlan = data.plan as 'basic' | 'expert';
            const updated = await updateSubscription(subscriptionPlan);

            if (updated) {
              toast({
                title: language === 'bm' ? 'Langganan Dikemas Kini!' : 'Subscription Updated!',
                description: language === 'bm'
                  ? `Anda kini menggunakan pelan ${subscriptionPlan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'}.`
                  : `You are now on the ${subscriptionPlan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} plan.`,
              });
            } else {
              toast({
                title: language === 'bm' ? 'Pembayaran Berjaya!' : 'Payment Successful!',
                description: language === 'bm'
                  ? 'Terima kasih! Sila muat semula halaman jika langganan tidak dikemas kini.'
                  : 'Thank you! Please refresh if subscription is not updated.',
              });
            }
          } else {
            toast({
              title: language === 'bm' ? 'Pembayaran Berjaya!' : 'Payment Successful!',
              description: language === 'bm'
                ? 'Terima kasih! Langganan anda akan dikemas kini dalam beberapa minit.'
                : 'Thank you! Your subscription will be updated shortly.',
            });
          }
        } catch (error) {
          console.error('Error verifying payment:', error);
          toast({
            title: language === 'bm' ? 'Pembayaran Berjaya!' : 'Payment Successful!',
            description: language === 'bm'
              ? 'Terima kasih! Langganan anda akan dikemas kini dalam beberapa minit.'
              : 'Thank you! Your subscription will be updated shortly.',
          });
        } finally {
          setVerifyingPayment(false);
          // Clear the URL params
          window.history.replaceState({}, '', '/subscription');
        }
      } else if (status === '3') {
        toast({
          title: language === 'bm' ? 'Pembayaran Gagal' : 'Payment Failed',
          description: language === 'bm'
            ? 'Pembayaran tidak berjaya. Sila cuba lagi.'
            : 'Payment was not successful. Please try again.',
          variant: 'destructive',
        });
        window.history.replaceState({}, '', '/subscription');
      }
    };

    verifyAndUpdateSubscription();
  }, [searchParams, authUser, language, toast, updateSubscription]);

  const currentPlan = profile.subscription || 'free';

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
        <div>
          <h1 className="text-xl font-bold text-foreground">{t('sub.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('sub.subtitle')}</p>
        </div>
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

      {/* Plans */}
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
                    <span className="text-xs text-muted-foreground block">{t('sub.perMonth')}</span>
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
                    onClick={() => handleSubscribe(plan.id as 'basic' | 'expert')}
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

      {/* Footer note */}
      <p className="text-center text-xs text-muted-foreground mt-6 px-4">
        {language === 'bm' 
          ? 'Pembayaran selamat melalui ToyyibPay. Boleh dibatalkan bila-bila masa.'
          : 'Secure payment via ToyyibPay. Cancel anytime.'
        }
      </p>

      {/* ToyyibPay logo */}
      <div className="flex justify-center mt-4 mb-8">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-xs">Powered by</span>
          <span className="font-semibold text-sm">ToyyibPay</span>
        </div>
      </div>
    </div>
  );
};

export default Subscription;
