import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import MimiAvatar from '@/components/MimiAvatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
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

  // Show expiry reminder for paid plans with upcoming expiry (7 days or less)
  const showExpiryReminder = 
    profile.subscription !== 'free' &&
    daysUntilExpiry !== null &&
    daysUntilExpiry > 0 &&
    daysUntilExpiry <= 7;

  if (!showDowngradeMessage && !showExpiryReminder) {
    return null;
  }

  const getPlanName = () => {
    return profile.subscription === 'expert' ? 'Mimi Expert' : 'Mimi Basic';
  };

  // Post-downgrade message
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

  // 3 days or less - urgent reminder
  if (daysUntilExpiry !== null && daysUntilExpiry <= 3) {
    return (
      <Card className={cn("border-amber-300 bg-amber-50/50 dark:bg-amber-900/10", className)}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground mb-1">
                {language === 'bm' ? '🌿 Peringatan Ringkas' : '🌿 Friendly Reminder'}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                {language === 'bm'
                  ? `Langganan Mimi akan tamat dalam ${daysUntilExpiry} hari. Tiada caj automatik. Mimi akan kekal bersama ibu/ayah dalam versi Percuma 🤍`
                  : `Mimi's plan will end in ${daysUntilExpiry} days. No automatic charges. Mimi will continue with the Free plan 🤍`}
              </p>
              <Button
                variant="link"
                size="sm"
                className="p-0 h-auto text-xs gap-1"
                onClick={() => navigate('/subscription')}
              >
                {language === 'bm' ? 'Lihat pelan' : 'View plans'}
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 7 days or less - gentle reminder
  return (
    <Card className={cn("border-primary/20 bg-primary/5", className)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground mb-1">
              {language === 'bm' ? '🌱 Peringatan Mesra' : '🌱 Gentle Reminder'}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed mb-2">
              {language === 'bm'
                ? `Langganan ${getPlanName()} akan tamat dalam ${daysUntilExpiry} hari. Tiada caj automatik. Selepas tamat, Mimi akan kembali ke versi Percuma, dan masih boleh membantu ibu/ayah. Jika ibu/ayah rasa sokongan tambahan masih diperlukan, naik taraf boleh dibuat bila-bila masa 💚`
                : `Your ${getPlanName()} plan will end in ${daysUntilExpiry} days. There is no automatic charge. Mimi will return to the Free plan and continue supporting you. You may upgrade anytime if you need additional support 💚`}
            </p>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto text-xs gap-1"
              onClick={() => navigate('/subscription')}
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