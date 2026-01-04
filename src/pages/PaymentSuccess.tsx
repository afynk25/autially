import React, { useState, useEffect, useCallback } from 'react';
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
import { cn } from '@/lib/utils';

const PLAN_DETAILS = {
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
};

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const { user: authUser } = useAuth();
  const { profile, reloadProfile, updateSubscription } = useFirestoreProfile();
  const { toast } = useToast();

  const [checking, setChecking] = useState(true);
  const [activated, setActivated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [manualChecking, setManualChecking] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'expert' | null>(null);

  const maxRetries = 5;
  const retryInterval = 3000;

  // Get plan from URL params or localStorage
  useEffect(() => {
    const planParam = searchParams.get('plan');
    const orderRef = searchParams.get('order_id');
    const storedPlan = localStorage.getItem('selectedPlan');
    
    // Try order_id first (format: userId_plan_timestamp)
    if (orderRef) {
      const parts = orderRef.split('_');
      if (parts.length >= 2 && (parts[1] === 'basic' || parts[1] === 'expert')) {
        setSelectedPlan(parts[1] as 'basic' | 'expert');
        return;
      }
    }
    
    if (planParam === 'basic' || planParam === 'expert') {
      setSelectedPlan(planParam);
    } else if (storedPlan === 'basic' || storedPlan === 'expert') {
      setSelectedPlan(storedPlan as 'basic' | 'expert');
    }
  }, [searchParams]);

  // Verify payment with backend and update subscription
  const verifyAndActivate = useCallback(async (): Promise<boolean> => {
    if (!authUser || !selectedPlan) return false;

    const billCode = searchParams.get('billcode') || localStorage.getItem('paymentBillCode');
    
    if (!billCode) {
      console.log('[PaymentSuccess] No billCode found');
      return false;
    }

    try {
      const idToken = await auth.currentUser?.getIdToken(true);
      if (!idToken) return false;

      console.log('[PaymentSuccess] Verifying payment with backend...');
      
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
            plan: selectedPlan,
            userId: authUser.uid,
          }),
        }
      );

      const result = await response.json();
      console.log('[PaymentSuccess] Verification result:', result);

      if (result.success && result.verified) {
        // Payment confirmed - update subscription locally
        const success = await updateSubscription(selectedPlan);
        if (success) {
          console.log('[PaymentSuccess] Subscription activated successfully');
          return true;
        }
      }

      return false;
    } catch (err) {
      console.error('[PaymentSuccess] Verification error:', err);
      return false;
    }
  }, [authUser, selectedPlan, searchParams, updateSubscription]);

  // Check if subscription is already active (callback might have processed it)
  const checkPaymentStatus = useCallback(async () => {
    if (!authUser) return;

    try {
      // First, reload profile to check if callback already updated subscription
      await reloadProfile();
      
      // Give time for profile to update
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Check if subscription is already active
      if (profile.subscription === selectedPlan && selectedPlan) {
        console.log('[PaymentSuccess] Subscription already active from callback');
        setActivated(true);
        setChecking(false);
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentExternalRef');
        return;
      }

      // If not yet updated, try direct verification
      if (retryCount < maxRetries) {
        const verified = await verifyAndActivate();
        
        if (verified) {
          setActivated(true);
          setChecking(false);
          localStorage.removeItem('selectedPlan');
          localStorage.removeItem('paymentBillCode');
          localStorage.removeItem('paymentExternalRef');
        } else {
          // Schedule retry
          setRetryCount(prev => prev + 1);
        }
      } else {
        // Max retries reached
        setError(language === 'bm' 
          ? 'Tidak dapat mengesahkan pembayaran. Sila tekan butang di bawah untuk cuba lagi.'
          : 'Could not verify payment. Please click the button below to try again.');
        setChecking(false);
      }
    } catch (err) {
      console.error('[PaymentSuccess] Check error:', err);
      setRetryCount(prev => prev + 1);
    }
  }, [authUser, profile.subscription, selectedPlan, retryCount, reloadProfile, verifyAndActivate, language]);

  // Initial check and retries
  useEffect(() => {
    if (!checking || activated) return;
    
    const timer = setTimeout(() => {
      checkPaymentStatus();
    }, retryCount === 0 ? 1000 : retryInterval);

    return () => clearTimeout(timer);
  }, [retryCount, checking, activated, checkPaymentStatus]);

  // Manual check button - FAILSAFE
  const handleManualCheck = async () => {
    setManualChecking(true);
    setError(null);

    try {
      await reloadProfile();
      
      // Check if now active
      if (profile.subscription === selectedPlan && selectedPlan) {
        setActivated(true);
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm' 
            ? 'Langganan anda telah diaktifkan.'
            : 'Your subscription has been activated.',
        });
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentExternalRef');
        return;
      }

      // Try direct verification
      const verified = await verifyAndActivate();
      
      if (verified) {
        setActivated(true);
        toast({
          title: language === 'bm' ? 'Berjaya!' : 'Success!',
          description: language === 'bm' 
            ? 'Pembayaran disahkan. Langganan anda kini aktif!'
            : 'Payment verified. Your subscription is now active!',
        });
        localStorage.removeItem('selectedPlan');
        localStorage.removeItem('paymentBillCode');
        localStorage.removeItem('paymentExternalRef');
      } else {
        setError(language === 'bm' 
          ? 'Pembayaran belum dapat disahkan. Jika sudah membayar, sila tunggu beberapa minit dan cuba lagi.'
          : 'Payment could not be verified yet. If you have paid, please wait a few minutes and try again.');
      }
    } catch (err) {
      console.error('[PaymentSuccess] Manual check error:', err);
      setError(language === 'bm' 
        ? 'Ralat semasa menyemak. Sila cuba lagi.'
        : 'Error while checking. Please try again.');
    } finally {
      setManualChecking(false);
    }
  };

  const planInfo = selectedPlan ? PLAN_DETAILS[selectedPlan] : null;
  const PlanIcon = planInfo?.icon || Zap;

  // Auto-redirect to home after 5 seconds if activated
  useEffect(() => {
    if (activated) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [activated, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-background animate-fade-in">
      {/* Loading State */}
      {checking && !activated && !error && (
        <div className="text-center space-y-6">
          <div className="relative">
            <MimiAvatar size="xl" mood="thinking" animated />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Mengesahkan Pembayaran...' : 'Verifying Payment...'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? `Sila tunggu sebentar (Percubaan ${retryCount + 1}/${maxRetries + 1})`
                : `Please wait a moment (Attempt ${retryCount + 1}/${maxRetries + 1})`}
            </p>
          </div>

          <div className="w-48 h-2 bg-muted rounded-full overflow-hidden mx-auto">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${((retryCount + 1) / (maxRetries + 1)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Error State - FAILSAFE UI */}
      {error && !activated && (
        <div className="text-center space-y-6 max-w-sm">
          <div className="relative">
            <MimiAvatar size="xl" mood="thinking" />
            <div className="absolute -bottom-2 right-1/4">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Perlu Pengesahan' : 'Verification Needed'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {error}
            </p>
          </div>

          <div className="space-y-3">
            {/* SEMAK STATUS PEMBAYARAN - Manual check button */}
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
              ? 'Jika masalah berterusan, sila hubungi sokongan.'
              : 'If the problem persists, please contact support.'}
          </p>
        </div>
      )}

      {/* Success State */}
      {activated && (
        <div className="text-center space-y-6 max-w-sm animate-fade-in">
          <div className="relative">
            <MimiAvatar size="xl" mood="happy" animated />
            <div className="absolute -bottom-2 right-1/4">
              <CheckCircle className="w-10 h-10 text-green-500" />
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
            <Card className={cn(planInfo.bgColor, "border-0")}>
              <CardContent className="p-4">
                <div className="flex items-center justify-center gap-3">
                  <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", planInfo.bgColor)}>
                    <PlanIcon className={cn("w-6 h-6", planInfo.color)} />
                  </div>
                  <div className="text-left">
                    <p className={cn("font-bold", planInfo.color)}>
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
