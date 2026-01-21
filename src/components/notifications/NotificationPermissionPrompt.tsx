import React from 'react';
import { Bell, BellOff, Loader2, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';

interface NotificationPermissionPromptProps {
  onDismiss?: () => void;
  onPermissionChange?: (granted: boolean) => void;
  variant?: 'card' | 'inline' | 'banner';
  childName?: string;
}

export const NotificationPermissionPrompt: React.FC<NotificationPermissionPromptProps> = ({
  onDismiss,
  onPermissionChange,
  variant = 'card',
  childName,
}) => {
  const { language } = useLanguage();
  const { updateNotificationPreferences } = useFirestoreProfile();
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

  const handleSubscribe = async () => {
    const success = await subscribe();
    
    // Save to Firestore
    await updateNotificationPreferences({
      permissionAsked: true,
      permissionGranted: success,
      permissionDenied: !success && Notification.permission === 'denied',
    });
    
    onPermissionChange?.(success);
  };

  const handleDismiss = async () => {
    // Mark as asked but user chose "later"
    await updateNotificationPreferences({
      permissionAsked: true,
    });
    onDismiss?.();
  };

  // Already subscribed - show toggle off option (inline only)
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

  // Permission denied - show subtle banner
  if (permission === 'denied') {
    if (variant === 'banner') {
      return (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-3">
          <div className="flex items-center gap-3">
            <BellOff className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <p className="text-sm text-amber-800 dark:text-amber-200 flex-1">
              {language === 'bm' 
                ? 'Notifikasi dimatikan. Hidupkan untuk peringatan tepat waktu.'
                : 'Notifications disabled. Enable for timely reminders.'}
            </p>
            {onDismiss && (
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={onDismiss}>
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      );
    }
    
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

  // Not subscribed - show prompt with empathetic copy
  const displayName = childName || (language === 'bm' ? 'anak anda' : 'your child');
  
  const mainMessage = language === 'bm'
    ? `Benarkan notifikasi supaya AutiAlly boleh ingatkan rutin dan temujanji ${childName ? displayName : 'anak'}.`
    : `Allow notifications so AutiAlly can remind you of ${childName ? displayName + "'s" : "your child's"} routines and appointments.`;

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
          onClick={handleSubscribe}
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

  if (variant === 'banner') {
    return (
      <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-4 h-4 text-primary" />
          </div>
          <p className="text-sm text-foreground flex-1">
            {mainMessage}
          </p>
          <Button
            variant="mimi"
            size="sm"
            onClick={handleSubscribe}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              language === 'bm' ? 'Benarkan' : 'Allow'
            )}
          </Button>
          {onDismiss && (
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={handleDismiss}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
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
                  ? '🔔 Aktifkan Peringatan'
                  : '🔔 Enable Reminders'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {mainMessage}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="mimi"
                size="sm"
                onClick={handleSubscribe}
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
                    {language === 'bm' ? 'Benarkan' : 'Allow'}
                  </>
                )}
              </Button>
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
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