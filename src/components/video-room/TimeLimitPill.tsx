import React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeLimitPillProps {
  timeRemainingMinutes: number;
  language: 'en' | 'bm';
}

const TimeLimitPill: React.FC<TimeLimitPillProps> = ({
  timeRemainingMinutes,
  language,
}) => {
  const isLow = timeRemainingMinutes <= 5;
  const isZero = timeRemainingMinutes <= 0;

  if (isZero) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium">
        <Clock className="w-3.5 h-3.5" />
        <span>
          {language === 'bm' ? 'Masa tamat' : 'Time\'s up'}
        </span>
      </div>
    );
  }

  return (
    <div className={cn(
      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium",
      isLow 
        ? "bg-accent text-accent-foreground" 
        : "bg-[hsl(var(--video-accent-light))] text-[hsl(var(--video-accent))]"
    )}>
      <Clock className="w-3.5 h-3.5" />
      <span>
        {timeRemainingMinutes} {language === 'bm' ? 'minit lagi' : 'min left'}
      </span>
    </div>
  );
};

export default TimeLimitPill;
