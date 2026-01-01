import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Bell, Moon, Volume2, Shield } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ open, onOpenChange }) => {
  const { language } = useLanguage();
  const { toast } = useToast();

  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    soundEffects: true,
    privacyMode: false,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = () => {
    // Save to localStorage for now
    localStorage.setItem('autiAlly-settings', JSON.stringify(settings));
    
    toast({
      title: language === 'bm' ? 'Berjaya!' : 'Success!',
      description: language === 'bm' ? 'Tetapan disimpan' : 'Settings saved',
    });

    onOpenChange(false);
  };

  const settingsItems = [
    {
      key: 'notifications' as const,
      icon: Bell,
      label: language === 'bm' ? 'Notifikasi' : 'Notifications',
      description: language === 'bm' ? 'Terima pemberitahuan peringatan' : 'Receive reminder notifications',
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {language === 'bm' ? 'Tetapan' : 'Settings'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {settingsItems.map(({ key, icon: Icon, label, description }) => (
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
              <Switch
                checked={settings[key]}
                onCheckedChange={() => handleToggle(key)}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            {language === 'bm' ? 'Batal' : 'Cancel'}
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
