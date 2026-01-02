import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader2, Sparkles, Crown, Zap, RefreshCw, AlertCircle } from 'lucide-react';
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
  const { profile, reloadProfile } = useFirestoreProfile();
  const { toast } = useToast();
  const [checking, setChecking] = useState(true);
  const [activated, setActivated] = useState(false);
  const [plan, setPlan] = useState<'basic' | 'expert' | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Get plan from various sources
  useEffect(() => {
    const orderRef = searchParams.get('order_id');
    const storedPlan = localStorage.getItem('selectedPlan') as 'basic' | 'expert' | null;
    
    // Try to get plan from order reference first
    if (orderRef) {
      const parts = orderRef.split('_');
      if (parts.length >= 2) {
        const planFromOrder = parts[1] as 'basic' | 'expert';
        if (planFromOrder === 'basic' || planFromOrder === 'expert') {
          setPlan(planFromOrder);
          return;
        }
      }
    }

    // Fallback to localStorage
    if (storedPlan) {
      setPlan(storedPlan);
    }
  }, [searchParams]);

  // Check payment status and profile update
  const checkPaymentStatus = useCallback(async () => {
    if (!authUser) {
      setChecking(false);
      setError(language === 'bm' 
        ? 'Sila log masuk untuk meneruskan.' 
        : 'Please log in to continue.');
      return;
    }

    try {
      // Reload profile to check if callback has updated it
      await reloadProfile();
      
      // Check if profile has been upgraded by callback
      const currentPlan = profile.subscription;
      
      if (currentPlan === 'basic' || currentPlan === 'expert') {
        // Payment was successful and callback has updated the profile
        setActivated(true);
        setPlan(currentPlan);
        setChecking(false);
        
        // Clear localStorage
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentExternalRef');
        
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm'
            ? `Akaun ${currentPlan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} anda telah diaktifkan.`
            : `Your ${currentPlan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} account has been activated.`,
        });
        
        // Redirect to home after delay
        setTimeout(() => {
          navigate('/');
        }, 3000);
        
        return;
      }
      
      // Profile not updated yet - callback might still be processing
      if (retryCount < 10) {
        // Retry after 2 seconds
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
        }, 2000);
      } else {
        // After 10 retries (20 seconds), show manual check option
        setChecking(false);
      }
    } catch (err) {
      console.error('Error checking payment status:', err);
      setChecking(false);
      setError(language === 'bm' 
        ? 'Ralat semasa menyemak status pembayaran.' 
        : 'Error checking payment status.');
    }
  }, [authUser, profile.subscription, reloadProfile, retryCount, language, toast, navigate]);

  // Auto-check on mount and retry
  useEffect(() => {
    checkPaymentStatus();
  }, [retryCount]); // Re-run when retryCount changes

  const handleManualCheck = async () => {
    setChecking(true);
    setError(null);
    setRetryCount(0);
    await reloadProfile();
    
    // Check again
    const currentPlan = profile.subscription;
    if (currentPlan === 'basic' || currentPlan === 'expert') {
      setActivated(true);
      setPlan(currentPlan);
      localStorage.removeItem('selectedPlan');
      localStorage.removeItem('paymentBillCode');
      localStorage.removeItem('paymentExternalRef');
      
      toast({
        title: language === 'bm' ? 'Berjaya!' : 'Success!',
        description: language === 'bm'
          ? `Akaun ${currentPlan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} anda telah diaktifkan.`
          : `Your ${currentPlan === 'expert' ? 'Mimi Expert' : 'Mimi Basic'} account has been activated.`,
      });
      
      setTimeout(() => navigate('/'), 2000);
    } else {
      setError(language === 'bm' 
        ? 'Pembayaran belum diproses. Sila tunggu beberapa minit atau hubungi sokongan.'
        : 'Payment not yet processed. Please wait a few minutes or contact support.');
    }
    setChecking(false);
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

  // Show checking state
  if (checking) {
    return (
      <div className="min-h-screen pb-8 px-4 pt-12 animate-fade-in flex flex-col items-center justify-center">
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
          <div className="absolute -bottom-2 -right-2">
            <MimiAvatar size="md" mood="thinking" animated />
          </div>
        </div>

        <h1 className="text-xl font-bold text-foreground text-center mb-2">
          {language === 'bm' ? 'Menyemak pembayaran...' : 'Checking payment...'}
        </h1>
        <p className="text-muted-foreground text-center text-sm mb-4">
          {language === 'bm' 
            ? 'Sila tunggu sementara kami mengesahkan pembayaran anda.' 
            : 'Please wait while we verify your payment.'}
        </p>
        
        {retryCount > 0 && (
          <p className="text-xs text-muted-foreground">
            {language === 'bm' ? 'Cuba semula' : 'Retry'}: {retryCount}/10
          </p>
        )}
      </div>
    );
  }

  // Show error state
  if (error && !activated) {
    return (
      <div className="min-h-screen pb-8 px-4 pt-12 animate-fade-in flex flex-col items-center">
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <AlertCircle className="w-12 h-12 text-amber-500" />
          </div>
          <div className="absolute -bottom-2 -right-2">
            <MimiAvatar size="md" mood="thinking" animated />
          </div>
        </div>

        <h1 className="text-xl font-bold text-foreground text-center mb-2">
          {language === 'bm' ? 'Pembayaran Sedang Diproses' : 'Payment Being Processed'}
        </h1>
        <p className="text-muted-foreground text-center text-sm mb-6 max-w-sm">
          {error}
        </p>

        <Button
          onClick={handleManualCheck}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          {language === 'bm' ? 'Semak Semula' : 'Check Again'}
        </Button>

        <Button
          variant="ghost"
          className="mt-4"
          onClick={() => navigate('/')}
        >
          {language === 'bm' ? 'Kembali ke Laman Utama' : 'Back to Home'}
        </Button>

        <p className="text-xs text-muted-foreground text-center mt-6 max-w-sm">
          {language === 'bm' 
            ? 'Jika masalah berterusan, sila hubungi sokongan dengan bukti pembayaran anda.'
            : 'If the problem persists, please contact support with your payment proof.'}
        </p>
      </div>
    );
  }

  // Show success state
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
          ? 'Pembayaran anda telah berjaya dan akaun telah diaktifkan.' 
          : 'Your payment was successful and your account has been activated.'}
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
                <span className="font-medium text-green-500">
                  {language === 'bm' ? 'Aktif' : 'Active'}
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

      {/* Success State */}
      <div className="text-center animate-fade-in">
        <p className="text-green-500 font-medium mb-2">
          {language === 'bm' ? 'Akaun diaktifkan!' : 'Account activated!'}
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          {language === 'bm' ? 'Mengalihkan ke laman utama...' : 'Redirecting to home...'}
        </p>
        
        <Button
          variant="outline"
          onClick={() => navigate('/')}
        >
          {language === 'bm' ? 'Pergi ke Laman Utama' : 'Go to Home'}
        </Button>
      </div>

      {/* Help Text */}
      <p className="text-xs text-muted-foreground text-center mt-6 max-w-sm animate-fade-in" style={{ animationDelay: '400ms' }}>
        {language === 'bm' 
          ? 'Resit pembayaran akan dihantar ke email anda.'
          : 'Payment receipt will be sent to your email.'}
      </p>
    </div>
  );
};

export default PaymentSuccess;
