import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, AlertCircle, Loader2, Home, RefreshCw, Crown, Zap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import MimiAvatar from '@/components/MimiAvatar';
import ExpertPlusOnboarding from '@/components/onboarding/ExpertPlusOnboarding';
import { cn } from '@/lib/utils';
import { SUPPORT_EMAIL, getSupportCopy } from '@/config/support';

// Active subscription plans - 'basic' is deprecated but kept for existing subscribers
const PLAN_DETAILS: Record<string, {
  name: string;
  nameBm: string;
  price: string;
  icon: typeof Crown;
  credits: number;
  color: string;
  bgColor: string;
}> = {
  basic: {
    name: 'Mimi Basic',
    nameBm: 'Mimi Asas',
    price: 'RM19',
    icon: Zap,
    credits: 20,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  expert: {
    name: 'Mimi Expert',
    nameBm: 'Mimi Pakar',
    price: 'RM39',
    icon: Crown,
    credits: 999,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
  },
  expert_plus: {
    name: 'Mimi Expert Plus',
    nameBm: 'Mimi Pakar Plus',
    price: 'RM69',
    icon: Crown,
    credits: 999,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
};

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const { user: authUser } = useAuth();
  const { profile, reloadProfile, updateSubscription } = useFirestoreProfile();
  const { toast } = useToast();

  const [status, setStatus] = useState<'checking' | 'processing' | 'success' | 'onboarding' | 'error'>('checking');
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [manualChecking, setManualChecking] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'expert' | 'expert_plus' | null>(null);

  // Use ref to prevent duplicate verification calls
  const verificationAttempted = useRef(false);

  const maxRetries = 5;
  const retryInterval = 3000;

  // Get plan from URL params or localStorage
  useEffect(() => {
    const storedPlan = localStorage.getItem('selectedPlan');
    
    if (storedPlan === 'basic' || storedPlan === 'expert' || storedPlan === 'expert_plus') {
      setSelectedPlan(storedPlan as 'basic' | 'expert' | 'expert_plus');
    }
  }, [searchParams]);

  // Verify payment with backend
  const verifyPayment = useCallback(async (): Promise<{ verified: boolean; activated: boolean }> => {
    if (!authUser) return { verified: false, activated: false };

    const billCode = localStorage.getItem('paymentBillCode');
    const plan = selectedPlan || localStorage.getItem('selectedPlan');
    
    try {
      const idToken = await auth.currentUser?.getIdToken(true);
      if (!idToken) return { verified: false, activated: false };

      console.log('[PaymentSuccess] Verifying payment...');
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-payment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            billCode,
            plan,
            userId: authUser.uid,
          }),
        }
      );

      const result = await response.json();
      console.log('[PaymentSuccess] Verification result:', result);

      if (result.success && result.verified && result.activated) {
        return { verified: true, activated: true };
      }
      
      if (result.pending) {
        return { verified: false, activated: false };
      }

      return { verified: result.verified || false, activated: result.activated || false };
    } catch (err) {
      console.error('[PaymentSuccess] Verification error:', err);
      return { verified: false, activated: false };
    }
  }, [authUser, selectedPlan]);

  // Main verification flow
  const runVerification = useCallback(async () => {
    if (!authUser || verificationAttempted.current) return;
    
    try {
      // First reload profile to check if callback already updated subscription
      await reloadProfile();
      
      // Check if subscription is already active (callback processed it)
      const currentSub = profile.subscription;
      if (currentSub === 'basic' || currentSub === 'expert' || currentSub === 'expert_plus') {
        console.log('[PaymentSuccess] Subscription already active:', currentSub);
        setSelectedPlan(currentSub);
        // Show onboarding for Expert Plus, otherwise show success
        if (currentSub === 'expert_plus') {
          setStatus('onboarding');
        } else {
          setStatus('success');
        }
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentUserId');
        return;
      }

      setStatus('processing');
      
      // Try verification with backend
      const { verified, activated } = await verifyPayment();

      if (activated) {
        // Reload profile to get updated data
        await reloadProfile();
        // Show onboarding for Expert Plus
        const plan = selectedPlan || (localStorage.getItem('selectedPlan') as 'expert_plus' | 'expert' | 'basic' | null);
        if (plan === 'expert_plus') {
          setStatus('onboarding');
        } else {
          setStatus('success');
        }
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentUserId');
        return;
      }

      // If not verified yet, schedule retry
      if (retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
      } else {
        // Max retries reached - show manual check option
        setError(language === 'bm' 
          ? 'Pengesahan mengambil masa lebih lama. Sila tekan butang di bawah untuk semak.'
          : 'Verification is taking longer. Please click below to check.');
        setStatus('error');
      }
    } catch (err) {
      console.error('[PaymentSuccess] Error:', err);
      if (retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
      } else {
        setError(language === 'bm' 
          ? 'Ralat semasa mengesahkan. Sila cuba lagi.'
          : 'Error during verification. Please try again.');
        setStatus('error');
      }
    }
  }, [authUser, profile.subscription, retryCount, reloadProfile, verifyPayment, language]);

  // Initial check and retries
  useEffect(() => {
    if (status !== 'checking' && status !== 'processing') return;
    if (!authUser) return;
    
    const timer = setTimeout(() => {
      runVerification();
    }, retryCount === 0 ? 1500 : retryInterval);

    return () => clearTimeout(timer);
  }, [retryCount, status, authUser, runVerification]);

  // Manual check button
  const handleManualCheck = async () => {
    setManualChecking(true);
    setError(null);
    verificationAttempted.current = false;

    try {
      // Reload profile first
      await reloadProfile();
      
      // Check if now active
      const currentSub = profile.subscription;
      if (currentSub === 'basic' || currentSub === 'expert' || currentSub === 'expert_plus') {
        setSelectedPlan(currentSub);
        // Show onboarding for Expert Plus
        if (currentSub === 'expert_plus') {
          setStatus('onboarding');
        } else {
          setStatus('success');
        }
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm' 
            ? 'Langganan anda telah diaktifkan.'
            : 'Your subscription has been activated.',
        });
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentUserId');
        return;
      }

      // Try direct verification
      const { verified, activated } = await verifyPayment();
      
      if (activated) {
        await reloadProfile();
        // Show onboarding for Expert Plus
        const plan = selectedPlan || (localStorage.getItem('selectedPlan') as 'expert_plus' | 'expert' | 'basic' | null);
        if (plan === 'expert_plus') {
          setStatus('onboarding');
        } else {
          setStatus('success');
        }
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm' 
            ? 'Pembayaran disahkan. Langganan anda kini aktif!'
            : 'Payment verified. Your subscription is now active!',
        });
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentUserId');
      } else {
        setError(language === 'bm' 
          ? 'Pembayaran masih diproses. Jika sudah membayar, tunggu 1-2 minit dan cuba lagi.'
          : 'Payment still processing. If paid, wait 1-2 minutes and try again.');
        setStatus('error');
      }
    } catch (err) {
      console.error('[PaymentSuccess] Manual check error:', err);
      setError(language === 'bm' 
        ? 'Ralat semasa menyemak. Sila cuba lagi.'
        : 'Error while checking. Please try again.');
      setStatus('error');
    } finally {
      setManualChecking(false);
    }
  };

  const planInfo = selectedPlan ? PLAN_DETAILS[selectedPlan] : null;
  const PlanIcon = planInfo?.icon || Zap;

  // Auto-redirect to home after 5 seconds if success
  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => {
        navigate('/');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  const isLoading = status === 'checking' || status === 'processing';

  // Expert Plus Onboarding handlers
  const handleOnboardingComplete = () => {
    navigate('/mimi');
  };

  const handleOnboardingSkip = () => {
    navigate('/');
  };

  // Show Expert Plus onboarding flow
  if (status === 'onboarding') {
    return (
      <ExpertPlusOnboarding 
        onComplete={handleOnboardingComplete} 
        onSkip={handleOnboardingSkip} 
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
      {/* Loading State */}
      {isLoading && (
        <div className="text-center space-y-6">
          <div className="relative">
            <MimiAvatar size="xl" mood="thinking" animated />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">
              {status === 'checking' 
                ? (language === 'bm' ? 'Menyemak Pembayaran...' : 'Checking Payment...')
                : (language === 'bm' ? 'Mengaktifkan Langganan...' : 'Activating Subscription...')
              }
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? `Sila tunggu sebentar (${retryCount + 1}/${maxRetries + 1})`
                : `Please wait a moment (${retryCount + 1}/${maxRetries + 1})`}
            </p>
          </div>

          <div className="w-48 h-2 bg-muted rounded-full overflow-hidden mx-auto">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${((retryCount + 1) / (maxRetries + 1)) * 100}%` }}
            />
          </div>

          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
            {language === 'bm' 
              ? 'Pembayaran sedang diproses. Ini mungkin mengambil sedikit masa.'
              : 'Payment is being processed. This may take a moment.'}
          </p>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && (
        <div className="text-center space-y-6 max-w-sm">
          <div className="relative">
            <MimiAvatar size="xl" mood="thinking" />
            <div className="absolute -bottom-2 right-1/4">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Sedang Diproses' : 'Still Processing'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {error}
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleManualCheck} 
              disabled={manualChecking}
              className="w-full gap-2"
            >
              {manualChecking ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {language === 'bm' ? 'Menyemak...' : 'Checking...'}
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  {language === 'bm' ? 'Semak Status Pembayaran' : 'Check Payment Status'}
                </>
              )}
            </Button>

            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
              className="w-full gap-2"
            >
              <Home className="w-4 h-4" />
              {language === 'bm' ? 'Kembali ke Utama' : 'Back to Home'}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            {language === 'bm' 
              ? 'Langganan akan diaktifkan secara automatik selepas pembayaran berjaya.'
              : 'Subscription will activate automatically after successful payment.'}
          </p>
          <p className="text-xs text-muted-foreground/80 mt-2">
            {getSupportCopy(language).persistentIssue}
          </p>
        </div>
      )}

      {/* Success State (for non-Expert Plus plans) */}
      {status === 'success' && (
        <div className="text-center space-y-6 max-w-sm animate-fade-in">
          <div className="relative">
            <MimiAvatar size="xl" mood="happy" animated />
            <div className="absolute -bottom-2 right-1/4">
              <CheckCircle className="w-10 h-10 text-primary" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground">
              {language === 'bm' ? 'Pembayaran Berjaya!' : 'Payment Successful!'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'bm' 
                ? 'Terima kasih! Akaun anda telah diaktifkan selama 30 hari.'
                : 'Thank you! Your account has been activated for 30 days.'}
            </p>
          </div>

          {planInfo && (
            <Card className="bg-primary/10 border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <PlanIcon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-primary">
                      {language === 'bm' ? planInfo.nameBm : planInfo.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {planInfo.price} / 30 {language === 'bm' ? 'hari' : 'days'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Button 
            onClick={() => navigate('/')}
            className="w-full gap-2"
          >
            <Home className="w-4 h-4" />
            {language === 'bm' ? 'Mula Menggunakan Mimi' : 'Start Using Mimi'}
          </Button>

          <p className="text-xs text-muted-foreground animate-pulse">
            {language === 'bm' 
              ? 'Anda akan dialihkan dalam 5 saat...'
              : 'Redirecting in 5 seconds...'}
          </p>
        </div>
      )}
    </div>
  );
};

export default PaymentSuccess;
