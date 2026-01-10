import React, { useEffect, useState } from 'react';
import { Heart, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useOnboardingTooltips, TooltipScreen } from '@/hooks/useOnboardingTooltips';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';

interface TooltipContent {
  bm: string;
  en: string;
  icon: 'heart' | 'sparkle';
}

const tooltipContent: Record<TooltipScreen, TooltipContent> = {
  home: {
    bm: "Selamat datang 🤍\nAnda tidak perlu buat semuanya hari ini. Mari mula perlahan-lahan.",
    en: "Welcome 🤍\nYou don't have to do everything today. Let's take this one step at a time.",
    icon: 'heart',
  },
  mimi: {
    bm: "Mimi di sini untuk menyokong anda — bukan menghakimi.\nAnda boleh berbual bila-bila masa.",
    en: "Mimi is here to support you — never to judge.\nYou can talk anytime.",
    icon: 'heart',
  },
  modules: {
    bm: "Modul direka untuk rutin ringkas di rumah.\nPilih ikut keperluan anak anda hari ini.",
    en: "These modules are designed for simple home routines.\nChoose what fits your child today.",
    icon: 'sparkle',
  },
  schedule: {
    bm: "Jadual membantu anak rasa lebih selamat.\nMulakan dengan satu aktiviti sahaja.",
    en: "Schedules help children feel safer.\nStart with just one activity.",
    icon: 'sparkle',
  },
  profile: {
    bm: "Profil ini membantu AutiAlly menyesuaikan sokongan untuk anda dan anak.",
    en: "This profile helps AutiAlly personalize support for you and your child.",
    icon: 'heart',
  },
};

interface OnboardingTooltipProps {
  screen: TooltipScreen;
  position?: 'top' | 'bottom' | 'center';
  className?: string;
}

const OnboardingTooltip: React.FC<OnboardingTooltipProps> = ({
  screen,
  position = 'top',
  className,
}) => {
  const { language } = useLanguage();
  const { shouldShowTooltip, completeTooltip, loading } = useOnboardingTooltips();
  const { profile } = useFirestoreProfile();
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  const isExpert = isUnlimitedPlan(profile.subscription);

  useEffect(() => {
    if (!loading && shouldShowTooltip(screen)) {
      // Small delay for smooth entrance
      const timer = setTimeout(() => setIsVisible(true), 300);
      return () => clearTimeout(timer);
    }
  }, [loading, shouldShowTooltip, screen]);

  const handleDismiss = async () => {
    setIsAnimatingOut(true);
    await new Promise((resolve) => setTimeout(resolve, 200));
    await completeTooltip(screen);
    setIsVisible(false);
  };

  if (!isVisible || loading) return null;

  const content = tooltipContent[screen];
  const IconComponent = content.icon === 'heart' ? Heart : Sparkles;

  const positionClasses = {
    top: 'top-4',
    bottom: 'bottom-24',
    center: 'top-1/2 -translate-y-1/2',
  };

  return (
    <div
      className={cn(
        "fixed left-4 right-4 z-50 pointer-events-auto",
        positionClasses[position],
        isAnimatingOut ? "animate-fade-out" : "animate-fade-in",
        className
      )}
      role="dialog"
      aria-labelledby="onboarding-tooltip-title"
      aria-describedby="onboarding-tooltip-desc"
    >
      <div className={cn(
        "relative mx-auto max-w-md",
        "bg-gradient-to-br from-pastel-mint/95 via-pastel-cream/95 to-pastel-peach/95",
        "backdrop-blur-md",
        "rounded-2xl",
        "border border-white/60",
        "shadow-lg shadow-sage/10",
        "p-5",
        "transition-all duration-300"
      )}>
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-white/50 transition-colors"
          aria-label={language === 'bm' ? 'Tutup' : 'Close'}
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>

        {/* Content */}
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={cn(
            "flex-shrink-0 w-10 h-10 rounded-xl",
            "bg-white/60 border border-white/80",
            "flex items-center justify-center",
            "shadow-sm"
          )}>
            <IconComponent className="w-5 h-5 text-primary" />
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0 pr-4">
            <p
              id="onboarding-tooltip-desc"
              className="text-sm text-foreground leading-relaxed whitespace-pre-line"
            >
              {language === 'bm' ? content.bm : content.en}
            </p>
            
            {/* Expert badge */}
            {isExpert && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                <Sparkles className="w-3 h-3 text-primary" />
                <span className="text-xs font-medium text-primary">
                  {language === 'bm' ? 'Sokongan Expert' : 'Expert Support'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Dismiss button */}
        <div className="mt-4 flex justify-end">
          <Button
            variant="soft"
            size="sm"
            onClick={handleDismiss}
            className="rounded-full px-5"
          >
            {language === 'bm' ? 'Faham' : 'Got it'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTooltip;
