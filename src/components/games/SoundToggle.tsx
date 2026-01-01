import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useSound } from '@/contexts/SoundContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface SoundToggleProps {
  showVolume?: boolean;
  className?: string;
}

const SoundToggle: React.FC<SoundToggleProps> = ({ showVolume = false, className }) => {
  const { isSoundEnabled, toggleSound, volume, setVolume } = useSound();
  const { language } = useLanguage();

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSound}
        className="rounded-full h-10 w-10"
        title={language === 'bm' 
          ? (isSoundEnabled ? 'Matikan bunyi' : 'Hidupkan bunyi')
          : (isSoundEnabled ? 'Mute sound' : 'Enable sound')
        }
      >
        {isSoundEnabled ? (
          <Volume2 className="w-5 h-5 text-primary" />
        ) : (
          <VolumeX className="w-5 h-5 text-muted-foreground" />
        )}
      </Button>
      
      {showVolume && isSoundEnabled && (
        <div className="w-24">
          <Slider
            value={[volume * 100]}
            onValueChange={(val) => setVolume(val[0] / 100)}
            max={100}
            step={10}
            className="cursor-pointer"
          />
        </div>
      )}
    </div>
  );
};

export default SoundToggle;
