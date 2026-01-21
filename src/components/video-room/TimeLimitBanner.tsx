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
      <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <p className="font-semibold text-destructive">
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
      "p-4 rounded-2xl border transition-colors",
      isLow 
        ? "bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800" 
        : "bg-pastel-sky/30 border-pastel-sky/50"
    )}>
      <div className="flex items-center gap-3 mb-3">
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center",
          isLow ? "bg-amber-100 dark:bg-amber-800/30" : "bg-pastel-sky/50"
        )}>
          <Clock className={cn("w-5 h-5", isLow ? "text-amber-600" : "text-primary")} />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-foreground">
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
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isLow ? "bg-amber-500" : "bg-primary"
          )}
          style={{ width: `${percentUsed}%` }}
        />
      </div>
    </div>
  );
};

export default TimeLimitBanner;
