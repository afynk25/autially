import React from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeLimitBannerProps {
  timeUsedMinutes: number;
  timeLimitMinutes: number;
  language: 'en' | 'bm';
}

const TimeLimitBanner: React.FC<TimeLimitBannerProps> = ({
  timeUsedMinutes,
  timeLimitMinutes,
  language,
}) => {
  const timeRemaining = Math.max(0, timeLimitMinutes - timeUsedMinutes);
  const percentUsed = Math.min(100, (timeUsedMinutes / timeLimitMinutes) * 100);
  const isLow = timeRemaining <= 5;
  const isExhausted = timeRemaining === 0;

  if (isExhausted) {
    return (
      <div className="p-5 rounded-3xl bg-destructive/10 border border-destructive/30">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-destructive/20 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <p className="font-bold text-destructive text-lg">
              {language === 'bm' ? 'Had masa harian dicapai' : 'Daily limit reached'}
            </p>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Cuba lagi esok ya! 🌟'
                : 'Try again tomorrow! 🌟'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "p-5 rounded-3xl border transition-colors",
      isLow 
        ? "bg-accent/50 border-accent" 
        : "bg-pastel-sky/30 border-pastel-sky/50"
    )}>
      <div className="flex items-center gap-4 mb-4">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center",
          isLow ? "bg-accent" : "bg-pastel-sky/60"
        )}>
          <Clock className="w-6 h-6 text-foreground" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-foreground text-lg">
            {timeRemaining} {language === 'bm' ? 'minit lagi' : 'minutes left'}
          </p>
          <p className="text-sm text-muted-foreground">
            {language === 'bm' 
              ? `${timeUsedMinutes} daripada ${timeLimitMinutes} minit digunakan`
              : `${timeUsedMinutes} of ${timeLimitMinutes} minutes used`}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isLow ? "bg-accent-foreground" : "bg-primary"
          )}
          style={{ width: `${percentUsed}%` }}
        />
      </div>
    </div>
  );
};

export default TimeLimitBanner;
