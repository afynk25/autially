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
  // Check if user was recently on a paid plan but now on free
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

  // Post-downgrade encouragement message
  if (showDowngradeMessage) {
    return (
      <Card className={cn("border-primary/20 bg-primary/5", className)}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <MimiAvatar size="sm" mood="calm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground leading-relaxed mb-2">
                {language === 'bm'
                  ? "Mimi masih di sini untuk bantu 🌱 Jika ibu/ayah perlukan sokongan tambahan, boleh naik taraf bila-bila masa."
                  : "Mimi is still here to help 🌱 If you need extra support, you can upgrade anytime."}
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

  // Expiry reminder for upcoming expiry
  const isUrgent = daysUntilExpiry !== null && daysUntilExpiry <= 3;
  
  const getMessage = () => {
    if (daysUntilExpiry === 1) {
      return language === 'bm'
        ? 'Langganan Mimi akan tamat esok. Tiada caj automatik.'
        : 'Your Mimi subscription expires tomorrow. No automatic charges.';
    }
    
    return language === 'bm'
      ? `Langganan Mimi akan tamat dalam ${daysUntilExpiry} hari. Tiada caj automatik.`
      : `Your Mimi subscription expires in ${daysUntilExpiry} days. No automatic charges.`;
  };

  const getPlanName = () => {
    return profile.subscription === 'expert' ? 'Mimi Expert' : 'Mimi Basic';
  };

  return (
    <Card
      className={cn(
        "border transition-all duration-300",
        isUrgent 
          ? "border-amber-300 bg-amber-50/50 dark:bg-amber-900/10" 
          : "border-primary/20 bg-primary/5",
        className
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
            isUrgent ? "bg-amber-100 dark:bg-amber-900/20" : "bg-primary/10"
          )}>
            <Clock className={cn(
              "w-5 h-5",
              isUrgent ? "text-amber-600 dark:text-amber-400" : "text-primary"
            )} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground mb-1">
              {getPlanName()}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {getMessage()}
            </p>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto mt-2 text-xs gap-1"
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