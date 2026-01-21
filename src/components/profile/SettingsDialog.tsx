import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Moon, Volume2, Shield, BellRing, Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import NotificationSoundPicker from './NotificationSoundPicker';
import { Separator } from '@/components/ui/separator';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ open, onOpenChange }) => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { 
    isSupported, 
    permission, 
    isSubscribed, 
    isLoading: notifLoading,
    subscribe, 
    unsubscribe 
  } = usePushNotifications();
  const { updateNotificationPreferences } = useFirestoreProfile();

  const [settings, setSettings] = useState({
    darkMode: false,
    soundEffects: true,
    privacyMode: false,
  });

  const [isTogglingNotif, setIsTogglingNotif] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('autiAlly-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch {}
    }
  }, []);

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleNotificationToggle = async () => {
    if (isTogglingNotif || notifLoading) return;
    
    setIsTogglingNotif(true);
    try {
      if (isSubscribed) {
        await unsubscribe();
        await updateNotificationPreferences({
          permissionGranted: false,
        });
        toast({
          title: language === 'bm' ? 'Notifikasi dimatikan' : 'Notifications disabled',
          description: language === 'bm' 
            ? 'Anda tidak akan menerima peringatan' 
            : 'You won\'t receive reminder alerts',
        });
      } else {
        const success = await subscribe();
        if (success) {
          await updateNotificationPreferences({
            permissionAsked: true,
            permissionGranted: true,
            permissionDenied: false,
          });
          toast({
            title: language === 'bm' ? 'Notifikasi dihidupkan' : 'Notifications enabled',
            description: language === 'bm' 
              ? 'Anda akan menerima peringatan untuk rutin dan temujanji' 
              : 'You\'ll receive alerts for routines and appointments',
          });
        }
      }
    } catch (error) {
      console.error('Error toggling notifications:', error);
    } finally {
      setIsTogglingNotif(false);
    }
  };

  const handleSave = () => {
    localStorage.setItem('autiAlly-settings', JSON.stringify(settings));
    
    toast({
      title: language === 'bm' ? 'Berjaya!' : 'Success!',
      description: language === 'bm' ? 'Tetapan disimpan' : 'Settings saved',
    });

    onOpenChange(false);
  };

  const getNotificationDescription = () => {
    if (!isSupported) {
      return language === 'bm' ? 'Pelayar tidak disokong' : 'Browser not supported';
    }
    if (permission === 'denied') {
      return language === 'bm' ? 'Disekat oleh pelayar' : 'Blocked by browser';
    }
    if (isSubscribed) {
      return language === 'bm' ? 'Peringatan aktif' : 'Alerts active';
    }
    return language === 'bm' ? 'Aktifkan peringatan' : 'Enable alerts';
  };

  const settingsItems = [
    {
      key: 'notifications' as const,
      icon: BellRing,
      label: language === 'bm' ? 'Notifikasi Peringatan' : 'Reminder Notifications',
      description: getNotificationDescription(),
      isNotification: true,
    },
    {
      key: 'darkMode' as const,
      icon: Moon,
      label: language === 'bm' ? 'Mod Gelap' : 'Dark Mode',
      description: language === 'bm' ? 'Gunakan tema gelap' : 'Use dark theme',
    },
    {
      key: 'soundEffects' as const,
      icon: Volume2,
      label: language === 'bm' ? 'Kesan Bunyi' : 'Sound Effects',
      description: language === 'bm' ? 'Mainkan bunyi untuk tindakan' : 'Play sounds for actions',
    },
    {
      key: 'privacyMode' as const,
      icon: Shield,
      label: language === 'bm' ? 'Mod Privasi' : 'Privacy Mode',
      description: language === 'bm' ? 'Sembunyikan maklumat sensitif' : 'Hide sensitive information',
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {language === 'bm' ? 'Tetapan' : 'Settings'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {settingsItems.map(({ key, icon: Icon, label, description, isNotification }) => (
            <div 
              key={key} 
              className="flex items-center justify-between p-3 rounded-xl bg-muted/50"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
              </div>
              {isNotification ? (
                <div className="flex items-center">
                  {(isTogglingNotif || notifLoading) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin text-muted-foreground" />
                  )}
                  <Switch
                    checked={isSubscribed}
                    onCheckedChange={handleNotificationToggle}
                    disabled={!isSupported || permission === 'denied' || isTogglingNotif || notifLoading}
                  />
                </div>
              ) : (
                <Switch
                  checked={settings[key as keyof typeof settings]}
                  onCheckedChange={() => handleToggle(key as keyof typeof settings)}
                />
              )}
            </div>
          ))}
          
          {/* Browser blocked notice */}
          {isSupported && permission === 'denied' && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30">
              <p className="text-xs text-destructive">
                {language === 'bm' 
                  ? '💡 Untuk menghidupkan notifikasi, sila benarkan dalam tetapan pelayar anda.' 
                  : '💡 To enable notifications, please allow them in your browser settings.'}
              </p>
            </div>
          )}
          
          {/* Notification Sound Picker - only show if notifications are enabled */}
          {isSubscribed && (
            <>
              <Separator className="my-4" />
              <NotificationSoundPicker />
            </>
          )}
        </div>
        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            {language === 'bm' ? 'Tutup' : 'Close'}
          </Button>
          <Button variant="mimi" className="flex-1" onClick={handleSave}>
            {language === 'bm' ? 'Simpan' : 'Save'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
