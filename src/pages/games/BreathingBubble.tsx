import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCalmMode } from '@/contexts/CalmModeContext';
import { useSound } from '@/contexts/SoundContext';
import SoundToggle from '@/components/games/SoundToggle';
import { cn } from '@/lib/utils';

const BreathingBubble: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { isCalmMode } = useCalmMode();
  const { playSound } = useSound();
  
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('rest');
  const [bubbleScale, setBubbleScale] = useState(1);
  const [isActive, setIsActive] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);

  const phaseDurations = {
    inhale: 4000,
    hold: 2000,
    exhale: 6000,
    rest: 2000,
  };

  const phaseTexts = {
    inhale: language === 'bm' ? 'Tarik nafas...' : 'Breathe in...',
    hold: language === 'bm' ? 'Tahan...' : 'Hold...',
    exhale: language === 'bm' ? 'Hembus...' : 'Breathe out...',
    rest: language === 'bm' ? 'Rehat...' : 'Rest...',
  };

  const runBreathingCycle = useCallback(() => {
    if (!isActive) return;

    // Inhale
    setPhase('inhale');
    setBubbleScale(1.5);
    playSound('inhale');

    setTimeout(() => {
      if (!isActive) return;
      // Hold
      setPhase('hold');
      playSound('hold');
    }, phaseDurations.inhale);

    setTimeout(() => {
      if (!isActive) return;
      // Exhale
      setPhase('exhale');
      setBubbleScale(1);
      playSound('exhale');
    }, phaseDurations.inhale + phaseDurations.hold);

    setTimeout(() => {
      if (!isActive) return;
      // Rest
      setPhase('rest');
      playSound('gentle-chime');
      setCycleCount(prev => prev + 1);
    }, phaseDurations.inhale + phaseDurations.hold + phaseDurations.exhale);
  }, [isActive, phaseDurations, playSound]);

  useEffect(() => {
    if (!isActive) return;

    const totalCycleDuration = 
      phaseDurations.inhale + phaseDurations.hold + phaseDurations.exhale + phaseDurations.rest;

    runBreathingCycle();
    const interval = setInterval(runBreathingCycle, totalCycleDuration);

    return () => clearInterval(interval);
  }, [isActive, runBreathingCycle]);

  const handleStart = () => {
    setIsActive(true);
    setCycleCount(0);
  };

  const handleStop = () => {
    setIsActive(false);
    setPhase('rest');
    setBubbleScale(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-sky via-pastel-mint/30 to-pastel-lavender/20 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/games')} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-lg text-foreground">
              {language === 'bm' ? 'Gelembung Pernafasan' : 'Breathing Bubble'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Ikut gelembung untuk menenangkan diri' : 'Follow the bubble to calm down'}
            </p>
          </div>
          <SoundToggle />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6">
        {/* Breathing Bubble */}
        <div className="relative mb-8">
          {/* Outer glow rings */}
          <div 
            className={cn(
              "absolute inset-0 rounded-full bg-pastel-mint/30 blur-xl transition-all",
              !isCalmMode && "duration-[4000ms]"
            )}
            style={{ 
              transform: `scale(${bubbleScale * 1.3})`,
              transitionDuration: isCalmMode ? '100ms' : 
                phase === 'inhale' ? '4000ms' : 
                phase === 'exhale' ? '6000ms' : '500ms'
            }}
          />
          
          {/* Main bubble */}
          <div 
            className={cn(
              "w-48 h-48 rounded-full flex items-center justify-center",
              "bg-gradient-to-br from-pastel-mint via-pastel-blue to-pastel-lavender",
              "shadow-glow border-4 border-white/50",
              "transition-all ease-in-out"
            )}
            style={{ 
              transform: `scale(${bubbleScale})`,
              transitionDuration: isCalmMode ? '100ms' : 
                phase === 'inhale' ? '4000ms' : 
                phase === 'exhale' ? '6000ms' : '500ms'
            }}
          >
            {/* Inner highlight */}
            <div className="w-32 h-32 rounded-full bg-white/30 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/40" />
            </div>
          </div>
        </div>

        {/* Phase Text */}
        <div className="text-center mb-8">
          <p className={cn(
            "text-2xl font-bold text-foreground transition-opacity duration-500",
            isActive ? "opacity-100" : "opacity-50"
          )}>
            {isActive ? phaseTexts[phase] : (language === 'bm' ? 'Sedia untuk bermula?' : 'Ready to start?')}
          </p>
          {isActive && cycleCount > 0 && (
            <p className="text-sm text-muted-foreground mt-2">
              {language === 'bm' ? `Kitaran: ${cycleCount}` : `Cycles: ${cycleCount}`}
            </p>
          )}
        </div>

        {/* Control Button */}
        {!isActive ? (
          <Button 
            variant="mimi" 
            size="xl" 
            onClick={handleStart}
            className="px-12"
          >
            {language === 'bm' ? 'Mula' : 'Start'}
          </Button>
        ) : (
          <Button 
            variant="soft" 
            size="xl" 
            onClick={handleStop}
            className="px-12"
          >
            {language === 'bm' ? 'Selesai' : 'Finish'}
          </Button>
        )}

        {/* Gentle encouragement */}
        {isActive && (
          <p className="text-center text-muted-foreground text-sm mt-8 max-w-xs animate-fade-in">
            {language === 'bm' 
              ? 'Bagus! Teruskan perlahan-lahan. Anda sedang melakukan dengan baik.' 
              : 'Great! Keep going slowly. You are doing wonderfully.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default BreathingBubble;
