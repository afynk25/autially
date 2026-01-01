import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSound } from '@/contexts/SoundContext';
import SoundToggle from '@/components/games/SoundToggle';
import AnimalCompanion, { AnimalType, animalNames } from '@/components/games/AnimalCompanion';
import { cn } from '@/lib/utils';

const animals: AnimalType[] = ['cat', 'turtle', 'rabbit'];

const AnimalBreathing: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { playSound } = useSound();
  
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalType>('cat');
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('rest');
  const [isActive, setIsActive] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);

  const phaseDurations = {
    inhale: 4000,
    hold: 2000,
    exhale: 6000,
    rest: 2000,
  };

  const phaseTexts = {
    inhale: language === 'bm' ? 'Tarik nafas bersama...' : 'Breathe in together...',
    hold: language === 'bm' ? 'Tahan perlahan...' : 'Hold gently...',
    exhale: language === 'bm' ? 'Hembus perlahan...' : 'Breathe out slowly...',
    rest: language === 'bm' ? 'Rehat sebentar...' : 'Rest a moment...',
  };

  const animalSounds: Record<AnimalType, () => void> = {
    cat: () => playSound('purr'),
    turtle: () => playSound('water-drop'),
    rabbit: () => playSound('gentle-chime'),
    bird: () => playSound('chirp'),
    fish: () => playSound('wave'),
    dog: () => playSound('heartbeat-slow'),
  };

  const runBreathingCycle = useCallback(() => {
    if (!isActive) return;

    // Inhale
    setPhase('inhale');
    playSound('inhale');

    setTimeout(() => {
      if (!isActive) return;
      setPhase('hold');
      playSound('hold');
    }, phaseDurations.inhale);

    setTimeout(() => {
      if (!isActive) return;
      setPhase('exhale');
      playSound('exhale');
    }, phaseDurations.inhale + phaseDurations.hold);

    setTimeout(() => {
      if (!isActive) return;
      setPhase('rest');
      animalSounds[selectedAnimal]();
      setCycleCount(prev => prev + 1);
    }, phaseDurations.inhale + phaseDurations.hold + phaseDurations.exhale);
  }, [isActive, selectedAnimal, playSound]);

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
  };

  const selectAnimal = (animal: AnimalType) => {
    setSelectedAnimal(animal);
    playSound('tap');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-peach/30 via-pastel-mint/20 to-pastel-lavender/30 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/games')} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-lg text-foreground">
              {language === 'bm' ? 'Pernafasan Haiwan' : 'Animal Breathing'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Bernafas bersama rakan haiwan' : 'Breathe with your animal friend'}
            </p>
          </div>
          <SoundToggle />
        </div>
      </div>

      {/* Animal Selection */}
      {!isActive && (
        <div className="px-6 py-6">
          <p className="text-center text-muted-foreground mb-4">
            {language === 'bm' ? 'Pilih rakan haiwan anda:' : 'Choose your animal friend:'}
          </p>
          <div className="flex justify-center gap-4">
            {animals.map(animal => (
              <AnimalCompanion
                key={animal}
                animal={animal}
                size="md"
                isHappy={selectedAnimal === animal}
                onClick={() => selectAnimal(animal)}
                className={cn(
                  selectedAnimal === animal && "ring-4 ring-primary/50"
                )}
              />
            ))}
          </div>
          <p className="text-center text-sm text-foreground mt-3">
            {language === 'bm' 
              ? animalNames[selectedAnimal].bm 
              : animalNames[selectedAnimal].en}
          </p>
        </div>
      )}

      {/* Main Breathing Area */}
      <div className="flex flex-col items-center justify-center min-h-[50vh] px-6">
        {/* Breathing Animal */}
        <div className="relative mb-8">
          <div 
            className={cn(
              "absolute inset-0 rounded-full blur-2xl transition-all duration-[4000ms]",
              phase === 'inhale' && "scale-150 bg-pastel-mint/40",
              phase === 'hold' && "scale-150 bg-pastel-lavender/40",
              phase === 'exhale' && "scale-100 bg-pastel-peach/30",
              phase === 'rest' && "scale-100 bg-pastel-sky/20"
            )}
          />
          <AnimalCompanion
            animal={selectedAnimal}
            size="xl"
            isBreathing={isActive}
            isHappy={phase === 'rest' && isActive}
            className={cn(
              "transition-all",
              phase === 'inhale' && "scale-125",
              phase === 'hold' && "scale-125",
              phase === 'exhale' && "scale-100",
            )}
          />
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
            {language === 'bm' ? 'Mula Bersama' : 'Start Together'}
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

        {/* Encouragement */}
        {isActive && (
          <p className="text-center text-muted-foreground text-sm mt-8 max-w-xs animate-fade-in">
            {language === 'bm' 
              ? `Bagus! ${animalNames[selectedAnimal].bm} juga bernafas bersama anda.`
              : `Great! ${animalNames[selectedAnimal].en} is breathing with you too.`}
          </p>
        )}
      </div>
    </div>
  );
};

export default AnimalBreathing;
