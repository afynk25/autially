import React from 'react';
import { Volume2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNotificationSound, NotificationSoundType } from '@/hooks/useNotificationSound';

interface NotificationSoundPickerProps {
  className?: string;
}

const NotificationSoundPicker: React.FC<NotificationSoundPickerProps> = ({ className }) => {
  const { language } = useLanguage();
  const { selectedSound, selectSound, sounds } = useNotificationSound();

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center gap-2 mb-2">
        <Volume2 className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-foreground">
          {language === 'bm' ? 'Bunyi Notifikasi' : 'Notification Sound'}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        {sounds.map((sound) => {
          const isSelected = selectedSound === sound.id;
          
          return (
            <button
              key={sound.id}
              type="button"
              onClick={() => selectSound(sound.id as NotificationSoundType)}
              className={cn(
                "relative flex flex-col items-start p-3 rounded-xl border-2 transition-all text-left",
                "hover:border-primary/50 hover:bg-primary/5",
                isSelected 
                  ? "border-primary bg-primary/10" 
                  : "border-border bg-muted/30"
              )}
            >
              {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
              
              <span className={cn(
                "text-sm font-medium",
                isSelected ? "text-primary" : "text-foreground"
              )}>
                {language === 'bm' ? sound.labelBm : sound.labelEn}
              </span>
              
              <span className="text-xs text-muted-foreground mt-0.5">
                {language === 'bm' ? sound.descriptionBm : sound.descriptionEn}
              </span>
            </button>
          );
        })}
      </div>
      
      <p className="text-xs text-muted-foreground text-center pt-1">
        {language === 'bm' 
          ? 'Ketik untuk dengar dan pilih bunyi' 
          : 'Tap to preview and select sound'}
      </p>
    </div>
  );
};

export default NotificationSoundPicker;
