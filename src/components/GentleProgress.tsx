import React from 'react';
import { Heart, Sparkles, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface GentleProgressProps {
  type: 'speech' | 'calm' | 'focus' | 'general';
  className?: string;
}

const progressMessages = {
  speech: {
    bm: [
      'Hari ini anak anda cuba satu bunyi baru 🤍',
      'Setiap perkataan baru adalah pencapaian besar',
      'Pertuturan berkembang pada kadar tersendiri',
    ],
    en: [
      'Today your child tried a new sound 🤍',
      'Every new word is a big achievement',
      'Speech develops at its own pace',
    ],
  },
  calm: {
    bm: [
      'Anak anda kekal tenang lebih lama hari ini',
      'Kemajuan kecil pun adalah kemajuan',
      'Setiap momen tenang adalah satu kejayaan',
    ],
    en: [
      'Your child stayed calm a little longer today',
      'Small progress is still progress',
      'Every calm moment is a success',
    ],
  },
  focus: {
    bm: [
      'Fokus anak anda bertambah baik sedikit demi sedikit',
      'Kesabaran adalah kunci dalam perjalanan ini',
      'Setiap usaha untuk fokus adalah satu langkah ke hadapan',
    ],
    en: [
      'Your child\'s focus is improving little by little',
      'Patience is key in this journey',
      'Every effort to focus is a step forward',
    ],
  },
  general: {
    bm: [
      'Anda sedang buat yang terbaik hari ini 💚',
      'Kemajuan nampak berbeza untuk setiap anak',
      'Hari ini adalah hari yang baik untuk bermula',
    ],
    en: [
      'You\'re doing your best today 💚',
      'Progress looks different for every child',
      'Today is a good day to start',
    ],
  },
};

const GentleProgress: React.FC<GentleProgressProps> = ({ type, className }) => {
  const { language } = useLanguage();
  
  // Get random message for the type
  const messages = progressMessages[type][language];
  const randomMessage = React.useMemo(() => 
    messages[Math.floor(Math.random() * messages.length)], 
    [messages]
  );

  const iconMap = {
    speech: '🗣️',
    calm: '🌿',
    focus: '🎯',
    general: '💚',
  };

  return (
    <Card className={cn(
      "border-pastel-mint/30 bg-gradient-to-br from-pastel-mint/10 to-pastel-cream/20",
      className
    )}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="text-2xl flex-shrink-0">{iconMap[type]}</div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground leading-relaxed">
              {randomMessage}
            </p>
            <p className="text-xs text-muted-foreground mt-1 italic">
              {language === 'bm' 
                ? '~ Kemajuan nampak berbeza untuk setiap anak.'
                : '~ Progress looks different for every child.'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GentleProgress;
