import React from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useLanguage } from '@/contexts/LanguageContext';

interface NotificationPermissionPromptProps {
  onDismiss?: () => void;
  variant?: 'card' | 'inline';
}

export const NotificationPermissionPrompt: React.FC<NotificationPermissionPromptProps> = ({
  onDismiss,
  variant = 'card',
}) => {
  const { language } = useLanguage();
  const { 
    isSupported, 
    permission, 
    isSubscribed, 
    isLoading, 
    subscribe,
    unsubscribe,
  } = usePushNotifications();

  // Don't show if not supported
  if (!isSupported) {
    return null;
  }

  // Already subscribed - show toggle off option
  if (isSubscribed) {
    if (variant === 'inline') {
      return (
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-primary" />
            <span className="text-sm text-foreground">
              {language === 'bm' ? 'Notifikasi peringatan' : 'Reminder notifications'}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={unsubscribe}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              language === 'bm' ? 'Matikan' : 'Turn off'
            )}
          </Button>
        </div>
      );
    }
    return null;
  }

  // Permission denied - show instructions
  if (permission === 'denied') {
    if (variant === 'inline') {
      return (
        <div className="flex items-center gap-3 py-2 text-muted-foreground">
          <BellOff className="w-5 h-5" />
          <span className="text-sm">
            {language === 'bm' 
              ? 'Notifikasi disekat. Sila aktifkan dalam tetapan pelayar.'
              : 'Notifications blocked. Enable in browser settings.'}
          </span>
        </div>
      );
    }
    return (
      <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <BellOff className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                {language === 'bm' 
                  ? 'Notifikasi Disekat'
                  : 'Notifications Blocked'}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                {language === 'bm'
                  ? 'Sila benarkan notifikasi dalam tetapan pelayar anda untuk menerima peringatan.'
                  : 'Please enable notifications in your browser settings to receive reminders.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Not subscribed - show prompt
  if (variant === 'inline') {
    return (
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
          <Bell className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {language === 'bm' ? 'Notifikasi peringatan' : 'Reminder notifications'}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={subscribe}
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            language === 'bm' ? 'Aktifkan' : 'Enable'
          )}
        </Button>
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                {language === 'bm' 
                  ? 'Aktifkan Notifikasi Peringatan'
                  : 'Enable Reminder Notifications'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {language === 'bm'
                  ? 'Benarkan notifikasi untuk peringatan rutin anak. Anda akan dimaklumkan 1 hari, 3 jam, dan pada waktu acara.'
                  : 'Allow notifications for your child\'s reminders. You\'ll be notified 1 day, 3 hours, and at event time.'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="mimi"
                size="sm"
                onClick={subscribe}
                disabled={isLoading}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {language === 'bm' ? 'Memproses...' : 'Processing...'}
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4 mr-2" />
                    {language === 'bm' ? 'Benarkan Notifikasi' : 'Allow Notifications'}
                  </>
                )}
              </Button>
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDismiss}
                  disabled={isLoading}
                >
                  {language === 'bm' ? 'Kemudian' : 'Later'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
