import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader2, Sparkles, Crown, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const { user: authUser } = useAuth();
  const { updateSubscription, reloadProfile } = useFirestoreProfile();
  const { toast } = useToast();
  const [activating, setActivating] = useState(false);
  const [activated, setActivated] = useState(false);
  const [plan, setPlan] = useState<'basic' | 'expert' | null>(null);

  // Parse plan from URL params
  useEffect(() => {
    const orderRef = searchParams.get('order_id');
    const billCode = searchParams.get('billcode');
    const status = searchParams.get('status_id');
    
    // Try to get plan from order reference
    if (orderRef) {
      const parts = orderRef.split('_');
      if (parts.length >= 2) {
        const planFromOrder = parts[1] as 'basic' | 'expert';
        if (planFromOrder === 'basic' || planFromOrder === 'expert') {
          setPlan(planFromOrder);
        }
      }
    }

    // If no plan found, check localStorage or default to basic
    if (!plan) {
      const storedPlan = localStorage.getItem('selectedPlan') as 'basic' | 'expert' | null;
      if (storedPlan) {
        setPlan(storedPlan);
      }
    }
  }, [searchParams]);

  const handleActivate = async () => {
    if (!authUser || !plan) {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' 
          ? 'Sila log masuk untuk mengaktifkan akaun.' 
          : 'Please log in to activate your account.',
        variant: 'destructive',
      });
      return;
    }

    setActivating(true);

    try {
      // Verify payment first
      const billCode = searchParams.get('billcode');
      if (billCode) {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-payment`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              billCode,
              userId: authUser.uid,
              plan,
            }),
          }
        );

        const data = await response.json();

        if (!data.success || !data.verified) {
          throw new Error(data.error || 'Payment verification failed');
        }
      }

      // Update subscription in Firebase
      const success = await updateSubscription(plan);

      if (success) {
        setActivated(true);
        localStorage.removeItem('selectedPlan');
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm'
            ? `Akaun ${plan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} anda telah diaktifkan.`
            : `Your ${plan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} account has been activated.`,
        });
        
        // Reload profile to reflect changes
        await reloadProfile();
        
        // Redirect to home after short delay
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        throw new Error('Failed to update subscription');
      }
    } catch (error) {
      console.error('Activation error:', error);
      toast({
        title: language === 'bm' ? 'Ralat Pengaktifan' : 'Activation Error',
        description: language === 'bm'
          ? 'Gagal mengaktifkan akaun. Sila hubungi sokongan.'
          : 'Failed to activate account. Please contact support.',
        variant: 'destructive',
      });
    } finally {
      setActivating(false);
    }
  };

  const planDetails = {
    basic: {
      name: 'Mimi Basic',
      price: 'RM19',
      icon: Zap,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    expert: {
      name: 'Mimi Expert',
      price: 'RM39',
      icon: Crown,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
  };

  const selectedPlan = plan ? planDetails[plan] : null;
  const PlanIcon = selectedPlan?.icon || Sparkles;

  return (
    <div className="min-h-screen pb-8 px-4 pt-12 animate-fade-in flex flex-col items-center">
      {/* Success Icon */}
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center animate-scale-in">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        <div className="absolute -bottom-2 -right-2">
          <MimiAvatar size="md" mood="happy" animated />
        </div>
      </div>

      {/* Success Message */}
      <h1 className="text-2xl font-bold text-foreground text-center mb-2 animate-slide-up">
        {language === 'bm' ? 'Terima kasih!' : 'Thank you!'}
      </h1>
      <p className="text-muted-foreground text-center mb-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
        {language === 'bm' 
          ? 'Pembayaran anda telah berjaya.' 
          : 'Your payment was successful.'}
      </p>

      {/* Plan Card */}
      {selectedPlan && (
        <Card className="w-full max-w-sm mb-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 mb-4">
              <div className={cn(
                "w-14 h-14 rounded-xl flex items-center justify-center",
                selectedPlan.bgColor
              )}>
                <PlanIcon className={cn("w-7 h-7", selectedPlan.color)} />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-foreground">{selectedPlan.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {selectedPlan.price} / 30 {language === 'bm' ? 'hari' : 'days'}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-muted-foreground border-t border-border pt-4">
              <div className="flex justify-between">
                <span>{language === 'bm' ? 'Status' : 'Status'}:</span>
                <span className={cn(
                  "font-medium",
                  activated ? "text-green-500" : "text-amber-500"
                )}>
                  {activated 
                    ? (language === 'bm' ? 'Aktif' : 'Active')
                    : (language === 'bm' ? 'Menunggu pengaktifan' : 'Pending activation')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'bm' ? 'Tempoh' : 'Duration'}:</span>
                <span className="font-medium text-foreground">30 {language === 'bm' ? 'hari' : 'days'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Activate Button */}
      {!activated ? (
        <Button
          size="lg"
          className={cn(
            "w-full max-w-sm gap-2 animate-slide-up",
            plan === 'expert' && "bg-amber-500 hover:bg-amber-600"
          )}
          style={{ animationDelay: '300ms' }}
          onClick={handleActivate}
          disabled={activating || !plan}
        >
          {activating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {language === 'bm' ? 'Mengaktifkan...' : 'Activating...'}
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              {language === 'bm' ? 'Aktifkan Akaun Saya' : 'Activate My Account'}
            </>
          )}
        </Button>
      ) : (
        <div className="text-center animate-fade-in">
          <p className="text-green-500 font-medium mb-2">
            {language === 'bm' ? 'Akaun diaktifkan!' : 'Account activated!'}
          </p>
          <p className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Mengalihkan ke laman utama...' : 'Redirecting to home...'}
          </p>
        </div>
      )}

      {/* Help Text */}
      <p className="text-xs text-muted-foreground text-center mt-6 max-w-sm animate-fade-in" style={{ animationDelay: '400ms' }}>
        {language === 'bm' 
          ? 'Jika anda menghadapi sebarang masalah, sila hubungi sokongan kami.'
          : 'If you encounter any issues, please contact our support.'}
      </p>
    </div>
  );
};

export default PaymentSuccess;
