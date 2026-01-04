import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, AlertTriangle, Crown, ArrowRight, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import MimiAvatar from '@/components/MimiAvatar';
import { cn } from '@/lib/utils';

interface SubscriptionReminderProps {
  className?: string;
}

const SubscriptionReminder: React.FC<SubscriptionReminderProps> = ({ className }) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { profile, daysUntilExpiry } = useFirestoreProfile();

  // Show post-downgrade message (when subscription just expired)
  const showDowngradeMessage = 
    profile.subscription === 'free' && 
    daysUntilExpiry !== null && 
    daysUntilExpiry <= 0;

  // Show expiry reminder for paid plans
  const showExpiryReminder = 
    profile.subscription !== 'free' &&
    daysUntilExpiry !== null &&
    daysUntilExpiry > 0 &&
    daysUntilExpiry <= 7;

  if (!showDowngradeMessage && !showExpiryReminder) {
    return null;
  }

  const getPlanName = () => {
    return profile.subscription === 'expert' 
      ? (language === 'bm' ? 'Mimi Pakar' : 'Mimi Expert')
      : (language === 'bm' ? 'Mimi Asas' : 'Mimi Basic');
  };

  // Post-downgrade message (subscription just expired)
  if (showDowngradeMessage) {
    return (
      <Card className={cn("border-primary/20 bg-primary/5", className)}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <MimiAvatar size="sm" mood="calm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground mb-1">
                {language === 'bm' ? '🌼 Langganan Mimi telah tamat.' : "🌼 Mimi's subscription has ended."}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                {language === 'bm'
                  ? 'Mimi kini kembali ke versi Percuma dan masih di sini untuk menyokong ibu/ayah. Jika perlukan sokongan tambahan, naik taraf boleh dibuat bila-bila masa 🌱'
                  : 'Mimi is now on the Free plan and still here to support you. You can upgrade anytime if you need more features 🌱'}
              </p>
              <Button
                variant="mimi"
                size="sm"
                className="gap-1"
                onClick={() => navigate('/subscription')}
              >
                <Heart className="w-3 h-3" />
                {language === 'bm' ? 'Lihat pelan' : 'View plans'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // URGENT: 1 day left - Tomorrow expiry
  if (daysUntilExpiry === 1) {
    return (
      <Card className={cn(
        "border-red-300 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20",
        "animate-pulse-gentle",
        className
      )}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 animate-bounce-gentle">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm text-red-700 dark:text-red-400">
                {language === 'bm' 
                  ? '⚠️ Langganan Tamat Esok!' 
                  : '⚠️ Subscription Expires Tomorrow!'}
              </h3>
              <p className="text-xs text-red-600/80 dark:text-red-400/80 mt-1">
                {language === 'bm' 
                  ? `Langganan ${getPlanName()} anda akan tamat esok. Sambung sekarang untuk terus nikmati semua ciri.`
                  : `Your ${getPlanName()} subscription expires tomorrow. Renew now to keep enjoying all features.`}
              </p>
              <Button
                size="sm"
                onClick={() => navigate('/subscription')}
                className="mt-3 bg-red-500 hover:bg-red-600 text-white gap-1"
              >
                {language === 'bm' ? 'Sambung Sekarang' : 'Renew Now'}
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // URGENT: 3 days or less
  if (daysUntilExpiry !== null && daysUntilExpiry <= 3) {
    return (
      <Card className={cn(
        "border-amber-300 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20",
        className
      )}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm text-amber-700 dark:text-amber-400">
                {language === 'bm' 
                  ? `⏰ ${daysUntilExpiry} Hari Lagi!` 
                  : `⏰ ${daysUntilExpiry} Days Left!`}
              </h3>
              <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-1">
                {language === 'bm' 
                  ? `Langganan ${getPlanName()} anda akan tamat dalam ${daysUntilExpiry} hari. Tiada caj automatik.`
                  : `Your ${getPlanName()} subscription expires in ${daysUntilExpiry} days. No automatic charges.`}
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate('/subscription')}
                className="mt-3 border-amber-400 text-amber-700 hover:bg-amber-100 gap-1"
              >
                {language === 'bm' ? 'Sambung Langganan' : 'Renew Subscription'}
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // GENTLE: 7 days or less
  return (
    <Card className={cn("border-primary/20 bg-primary/5", className)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Crown className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {getPlanName()}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'bm' 
                ? `Langganan anda akan tamat dalam ${daysUntilExpiry} hari. Tiada caj automatik.`
                : `Your subscription expires in ${daysUntilExpiry} days. No automatic charges.`}
            </p>
            <Button
              size="sm"
              variant="link"
              onClick={() => navigate('/subscription')}
              className="mt-2 px-0 h-auto text-primary gap-1"
            >
              {language === 'bm' ? 'Lihat pelan' : 'View plans'}
              <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SubscriptionReminder;