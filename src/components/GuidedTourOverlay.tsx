import React from 'react';
import { Heart, Sparkles, ChevronRight, ChevronLeft, X, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGuidedTour, TourStep } from '@/contexts/GuidedTourContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { isUnlimitedPlan } from '@/lib/subscription';
import { cn } from '@/lib/utils';

interface StepContent {
  bm: string;
  en: string;
  icon: 'heart' | 'sparkle';
}

const stepContent: Record<TourStep, StepContent> = {
  home: {
    bm: "Ini ialah laman utama. Anda boleh mula perlahan, ikut apa yang paling diperlukan hari ini.",
    en: "This is your home screen. Start slowly, with what feels most needed today.",
    icon: 'heart',
  },
  mimi: {
    bm: "Mimi ialah sokongan harian anda. Tiada soalan yang salah di sini.",
    en: "Mimi is your daily support. There are no wrong questions here.",
    icon: 'heart',
  },
  modules: {
    bm: "Modul membantu rutin di rumah — pendek, ringkas, dan fleksibel.",
    en: "These modules support home routines — short, simple, and flexible.",
    icon: 'sparkle',
  },
  schedule: {
    bm: "Jadual membantu anak rasa lebih selamat. Satu aktiviti pun sudah cukup.",
    en: "Schedules help children feel safer. Even one activity is enough.",
    icon: 'sparkle',
  },
  profile: {
    bm: "Profil ini membolehkan AutiAlly menyesuaikan sokongan untuk anda dan anak.",
    en: "This profile allows AutiAlly to personalize support for you and your child.",
    icon: 'heart',
  },
};

const stepTitles: Record<TourStep, { bm: string; en: string }> = {
  home: { bm: 'Laman Utama', en: 'Home' },
  mimi: { bm: 'Mimi', en: 'Mimi' },
  modules: { bm: 'Modul', en: 'Modules' },
  schedule: { bm: 'Jadual', en: 'Schedule' },
  profile: { bm: 'Profil', en: 'Profile' },
};

const GuidedTourOverlay: React.FC = () => {
  const { language } = useLanguage();
  const { 
    isActive, 
    currentStep, 
    currentStepName, 
    totalSteps, 
    nextStep, 
    previousStep, 
    skipTour 
  } = useGuidedTour();
  const { profile } = useFirestoreProfile();
  
  const isExpert = isUnlimitedPlan(profile.subscription);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!isActive) return null;

  const content = stepContent[currentStepName];
  const title = stepTitles[currentStepName];
  const IconComponent = content.icon === 'heart' ? Heart : Sparkles;
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[100] pointer-events-auto",
        !prefersReducedMotion && "animate-fade-in"
      )}
    >
      {/* Dimmed background overlay */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={skipTour}
      />

      {/* Tour card */}
      <div 
        className={cn(
          "absolute left-4 right-4 bottom-32 max-w-md mx-auto",
          !prefersReducedMotion && "animate-scale-in"
        )}
      >
        <div className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-amber-950/80 dark:via-orange-950/80 dark:to-rose-950/80 rounded-3xl shadow-2xl border border-amber-200/50 dark:border-amber-800/50 overflow-hidden">
          {/* Decorative top accent */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400" />
          
          {/* Close button */}
          <button
            onClick={skipTour}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/50 dark:bg-gray-800/50 hover:bg-white/80 dark:hover:bg-gray-800/80 transition-colors"
            aria-label={language === 'bm' ? 'Tutup panduan' : 'Close guide'}
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>

          <div className="p-6 pt-8">
            {/* Step indicator */}
            <div className="flex items-center justify-center gap-2 mb-4">
              {Array.from({ length: totalSteps }).map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    index === currentStep 
                      ? "w-6 bg-primary" 
                      : index < currentStep 
                        ? "w-2 bg-primary/50" 
                        : "w-2 bg-muted-foreground/20"
                  )}
                />
              ))}
            </div>

            {/* Expert badge */}
            {isExpert && (
              <div className="flex justify-center mb-3">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-xs font-medium text-purple-700 dark:text-purple-300">
                  <Award className="w-3 h-3" />
                  {language === 'bm' ? 'Sokongan Expert' : 'Expert Support'}
                </span>
              </div>
            )}

            {/* Icon and title */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <IconComponent className="w-5 h-5 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {language === 'bm' ? 'Langkah' : 'Step'} {currentStep + 1} / {totalSteps}
                </p>
                <h3 className="font-semibold text-lg text-foreground">
                  {title[language]}
                </h3>
              </div>
            </div>

            {/* Content */}
            <p className="text-center text-sm text-muted-foreground leading-relaxed mb-6 whitespace-pre-line">
              {content[language]}
            </p>

            {/* Navigation buttons */}
            <div className="flex items-center gap-3">
              {/* Previous / Skip button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={isFirstStep ? skipTour : previousStep}
                className="flex-1 h-11"
              >
                {isFirstStep ? (
                  <>
                    <X className="w-4 h-4 mr-1" />
                    {language === 'bm' ? 'Langkau' : 'Skip'}
                  </>
                ) : (
                  <>
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    {language === 'bm' ? 'Sebelum' : 'Back'}
                  </>
                )}
              </Button>

              {/* Next / Finish button */}
              <Button
                size="sm"
                onClick={nextStep}
                className={cn(
                  "flex-1 h-11",
                  isLastStep && "bg-gradient-to-r from-primary to-primary/80"
                )}
              >
                {isLastStep ? (
                  <>
                    {language === 'bm' ? 'Selesai' : 'Finish'}
                    <Sparkles className="w-4 h-4 ml-1" />
                  </>
                ) : (
                  <>
                    {language === 'bm' ? 'Seterusnya' : 'Next'}
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>

            {/* Reassuring note */}
            <p className="text-center text-xs text-muted-foreground/70 mt-4">
              {language === 'bm' 
                ? 'Anda boleh ulang panduan ini bila-bila masa dari Profil'
                : 'You can replay this guide anytime from Profile'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuidedTourOverlay;
