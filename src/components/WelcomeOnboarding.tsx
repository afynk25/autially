import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Sparkles, ChevronRight, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import MimiAvatar from '@/components/MimiAvatar';
import { cn } from '@/lib/utils';

interface WelcomeOnboardingProps {
  isFirstVisit: boolean;
  onComplete: () => void;
  onChallengeSelect?: (challenge: string) => void;
}

const challengeOptions = [
  { id: 'speech', label: { bm: 'Pertuturan', en: 'Speech' }, icon: '🗣️' },
  { id: 'tantrum', label: { bm: 'Tantrum', en: 'Tantrum' }, icon: '😤' },
  { id: 'sensory', label: { bm: 'Sensori', en: 'Sensory' }, icon: '👂' },
  { id: 'focus', label: { bm: 'Fokus', en: 'Focus' }, icon: '🎯' },
];

const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({ 
  isFirstVisit, 
  onComplete,
  onChallengeSelect 
}) => {
  const { language } = useLanguage();
  const [step, setStep] = useState<'welcome' | 'challenge' | null>(isFirstVisit ? 'welcome' : null);
  const [selectedChallenge, setSelectedChallenge] = useState<string | null>(null);

  if (!step) return null;

  const handleChallengeSelect = (challengeId: string) => {
    setSelectedChallenge(challengeId);
    onChallengeSelect?.(challengeId);
  };

  const handleComplete = () => {
    setStep(null);
    onComplete();
  };

  const handleSkip = () => {
    setStep(null);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/95 backdrop-blur-sm animate-fade-in">
      <Card className="w-full max-w-md border-primary/20 shadow-xl">
        <CardContent className="p-6">
          {step === 'welcome' && (
            <div className="text-center space-y-6 animate-slide-up">
              {/* Mimi Avatar */}
              <div className="flex justify-center">
                <MimiAvatar size="xl" mood="happy" />
              </div>
              
              {/* Welcome Message */}
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-foreground">
                  {language === 'bm' ? 'Selamat Datang ke AutiAlly' : 'Welcome to AutiAlly'}
                </h2>
                
                <div className="bg-pastel-mint/20 rounded-xl p-4">
                  <p className="text-base text-foreground leading-relaxed">
                    {language === 'bm' 
                      ? '"Anda tidak ketinggalan. Anda bermula dari tempat anda sekarang — dan itu sudah cukup baik."'
                      : '"You\'re not behind. You\'re starting from where you are — and that\'s enough."'}
                  </p>
                </div>
                
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' 
                    ? 'Mimi di sini untuk menyokong perjalanan keibubapaan anda, satu langkah pada satu masa.'
                    : 'Mimi is here to support your parenting journey, one step at a time.'}
                </p>
              </div>

              <Button
                variant="mimi"
                size="lg"
                className="w-full gap-2"
                onClick={() => setStep('challenge')}
              >
                {language === 'bm' ? 'Seterusnya' : 'Continue'}
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          )}

          {step === 'challenge' && (
            <div className="space-y-5 animate-slide-up">
              {/* Question */}
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-pastel-lavender/30 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-calm-purple" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {language === 'bm' 
                    ? 'Apa cabaran paling berat sekarang?'
                    : 'What feels hardest right now?'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' 
                    ? '(Pilihan ini membantu Mimi memahami keperluan anda)'
                    : '(This helps Mimi understand your needs)'}
                </p>
              </div>

              {/* Challenge Options */}
              <div className="grid grid-cols-2 gap-3">
                {challengeOptions.map((option) => (
                  <Button
                    key={option.id}
                    variant={selectedChallenge === option.id ? 'mimi' : 'outline'}
                    className={cn(
                      "h-auto py-4 flex flex-col gap-2 transition-all duration-300",
                      selectedChallenge === option.id && "ring-2 ring-primary scale-105"
                    )}
                    onClick={() => handleChallengeSelect(option.id)}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <span className="text-sm font-medium">{option.label[language]}</span>
                  </Button>
                ))}
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Button
                  variant="mimi"
                  size="lg"
                  className="w-full gap-2"
                  onClick={handleComplete}
                  disabled={!selectedChallenge}
                >
                  <Sparkles className="w-5 h-5" />
                  {language === 'bm' ? 'Mari Bermula' : "Let's Begin"}
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-muted-foreground"
                  onClick={handleSkip}
                >
                  {language === 'bm' ? 'Langkau buat masa ini' : 'Skip for now'}
                </Button>
              </div>

              {/* Reassurance */}
              <p className="text-xs text-center text-muted-foreground">
                {language === 'bm' 
                  ? 'Tiada tekanan. Anda boleh menukar ini bila-bila masa.'
                  : 'No pressure. You can change this anytime.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WelcomeOnboarding;
