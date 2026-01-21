import { useState, useCallback, useMemo } from 'react';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { usePushNotifications } from '@/hooks/usePushNotifications';

/**
 * Hook to manage notification permission state with Firestore persistence.
 * Prevents spamming the user with permission requests.
 */
export const useNotificationPermission = () => {
  const { profile, updateNotificationPreferences } = useFirestoreProfile();
  const { isSupported, permission, isSubscribed } = usePushNotifications();
  const [dismissed, setDismissed] = useState(false);

  const prefs = profile.notificationPreferences;

  // Check if we should show the prompt
  const shouldShowPrompt = useMemo(() => {
    // Not supported - don't show
    if (!isSupported) return false;
    
    // Already subscribed - don't show
    if (isSubscribed) return false;
    
    // User dismissed in this session - don't show
    if (dismissed) return false;
    
    // Permission already denied at browser level - show denied banner instead
    if (permission === 'denied') return false;
    
    // Already asked and user has made a decision - don't spam
    if (prefs?.permissionAsked && (prefs?.permissionGranted || prefs?.permissionDenied)) {
      return false;
    }
    
    // Check if we asked recently (within 7 days) and user clicked "later"
    if (prefs?.permissionAsked && prefs?.lastAskedAt) {
      const lastAsked = prefs.lastAskedAt.toDate?.() || new Date(0);
      const daysSinceAsked = (Date.now() - lastAsked.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceAsked < 7) return false;
    }
    
    return true;
  }, [isSupported, isSubscribed, dismissed, permission, prefs]);

  // Check if we should show denied banner
  const shouldShowDeniedBanner = useMemo(() => {
    if (!isSupported) return false;
    if (isSubscribed) return false;
    if (dismissed) return false;
    
    // Browser permission denied OR user previously denied
    return permission === 'denied' || prefs?.permissionDenied === true;
  }, [isSupported, isSubscribed, dismissed, permission, prefs]);

  // Dismiss the prompt for this session
  const dismissPrompt = useCallback(() => {
    setDismissed(true);
  }, []);

  // Mark permission as granted
  const markGranted = useCallback(async () => {
    await updateNotificationPreferences({
      permissionAsked: true,
      permissionGranted: true,
      permissionDenied: false,
    });
  }, [updateNotificationPreferences]);

  // Mark permission as denied
  const markDenied = useCallback(async () => {
    await updateNotificationPreferences({
      permissionAsked: true,
      permissionGranted: false,
      permissionDenied: true,
    });
  }, [updateNotificationPreferences]);

  return {
    shouldShowPrompt,
    shouldShowDeniedBanner,
    dismissPrompt,
    markGranted,
    markDenied,
    isSubscribed,
    isSupported,
  };
};
