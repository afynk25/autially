import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSound } from '@/contexts/SoundContext';
import SoundToggle from '@/components/games/SoundToggle';
import AnimalCompanion, { AnimalType, animalNames } from '@/components/games/AnimalCompanion';
import { cn } from '@/lib/utils';

const animals: AnimalType[] = ['cat', 'dog', 'rabbit', 'bird'];

interface TouchSparkle {
  id: number;
  x: number;
  y: number;
}

const GentleTouchAnimal: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { playSound } = useSound();
  
  const [selectedAnimal, setSelectedAnimal] = useState<AnimalType>('cat');
  const [isHappy, setIsHappy] = useState(false);
  const [touchCount, setTouchCount] = useState(0);
  const [sparkles, setSparkles] = useState<TouchSparkle[]>([]);
  const nextSparkleId = React.useRef(0);

  const animalResponses: Record<AnimalType, { sound: () => void; message: { bm: string; en: string } }> = {
    cat: { 
      sound: () => playSound('purr'), 
      message: { bm: 'Kucing berasa gembira dan tenang...', en: 'Cat feels happy and calm...' }
    },
    dog: { 
      sound: () => playSound('heartbeat-slow'), 
      message: { bm: 'Anjing berasa disayangi...', en: 'Dog feels loved...' }
    },
    rabbit: { 
      sound: () => playSound('gentle-chime'), 
      message: { bm: 'Arnab berasa selesa...', en: 'Rabbit feels comfortable...' }
    },
    bird: { 
      sound: () => playSound('chirp'), 
      message: { bm: 'Burung berkicau perlahan...', en: 'Bird chirps softly...' }
    },
    turtle: { 
      sound: () => playSound('water-drop'), 
      message: { bm: 'Penyu berasa aman...', en: 'Turtle feels safe...' }
    },
    fish: { 
      sound: () => playSound('wave'), 
      message: { bm: 'Ikan berenang tenang...', en: 'Fish swims calmly...' }
    },
  };

  const handleTouch = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    // Get touch position for sparkle
    let x = 50, y = 50;
    if ('touches' in e) {
      const touch = e.touches[0];
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      x = ((touch.clientX - rect.left) / rect.width) * 100;
      y = ((touch.clientY - rect.top) / rect.height) * 100;
    }

    // Add sparkle effect
    const sparkle: TouchSparkle = {
      id: nextSparkleId.current++,
      x,
      y,
    };
    setSparkles(prev => [...prev, sparkle]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => s.id !== sparkle.id));
    }, 1000);

    // Trigger animal response
    animalResponses[selectedAnimal].sound();
    setIsHappy(true);
    setTouchCount(prev => prev + 1);
    
    setTimeout(() => setIsHappy(false), 1500);
  }, [selectedAnimal, playSound]);

  const selectAnimal = (animal: AnimalType) => {
    setSelectedAnimal(animal);
    setTouchCount(0);
    playSound('tap');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-lavender/30 via-pastel-peach/20 to-pastel-mint/30 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/games')} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-lg text-foreground">
              {language === 'bm' ? 'Sentuhan Lembut' : 'Gentle Touch'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Sentuh haiwan dengan lembut' : 'Touch the animal gently'}
            </p>
          </div>
          <SoundToggle />
        </div>
      </div>

      {/* Animal Selection */}
      <div className="px-6 py-4">
        <div className="flex justify-center gap-3 flex-wrap">
          {animals.map(animal => (
            <AnimalCompanion
              key={animal}
              animal={animal}
              size="sm"
              isHappy={selectedAnimal === animal}
              onClick={() => selectAnimal(animal)}
              className={cn(
                selectedAnimal === animal && "ring-4 ring-primary/50"
              )}
            />
          ))}
        </div>
      </div>

      {/* Main Touch Area */}
      <div className="flex flex-col items-center justify-center px-6 py-8">
        {/* Touch Area */}
        <div 
          className="relative cursor-pointer touch-none"
          onClick={handleTouch}
          onTouchStart={handleTouch}
        >
          {/* Background glow */}
          <div className={cn(
            "absolute inset-0 rounded-full blur-3xl transition-all duration-500",
            isHappy ? "bg-pastel-mint/50 scale-150" : "bg-pastel-lavender/30 scale-100"
          )} />
          
          {/* Sparkle effects */}
          {sparkles.map(sparkle => (
            <div
              key={sparkle.id}
              className="absolute pointer-events-none animate-ping"
              style={{
                left: `${sparkle.x}%`,
                top: `${sparkle.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <span className="text-2xl">✨</span>
            </div>
          ))}
          
          {/* Animal */}
          <AnimalCompanion
            animal={selectedAnimal}
            size="xl"
            isHappy={isHappy}
            className={cn(
              "transition-transform duration-300",
              isHappy && "scale-110"
            )}
          />
        </div>

        {/* Response Text */}
        <div className="text-center mt-8 h-16">
          {isHappy ? (
            <p className="text-lg font-medium text-foreground animate-fade-in">
              {language === 'bm' 
                ? animalResponses[selectedAnimal].message.bm 
                : animalResponses[selectedAnimal].message.en}
            </p>
          ) : (
            <p className="text-muted-foreground">
              {language === 'bm' 
                ? `Sentuh ${animalNames[selectedAnimal].bm} dengan lembut` 
                : `Touch the ${animalNames[selectedAnimal].en} gently`}
            </p>
          )}
        </div>

        {/* Touch Count */}
        {touchCount > 0 && (
          <div className="mt-6 flex items-center gap-2">
            {Array.from({ length: Math.min(touchCount, 10) }).map((_, i) => (
              <span key={i} className="text-xl animate-scale-in" style={{ animationDelay: `${i * 50}ms` }}>
                💖
              </span>
            ))}
          </div>
        )}

        {/* Encouragement */}
        <p className="text-center text-muted-foreground text-sm mt-8 max-w-xs">
          {language === 'bm' 
            ? 'Sentuhan lembut membuat haiwan berasa selamat dan tenang.'
            : 'Gentle touches make the animal feel safe and calm.'}
        </p>
      </div>
    </div>
  );
};

export default GentleTouchAnimal;
