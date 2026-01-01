import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSound, SoundType } from '@/contexts/SoundContext';
import SoundToggle from '@/components/games/SoundToggle';
import AnimalCompanion, { AnimalType, animalEmojis, animalNames } from '@/components/games/AnimalCompanion';
import { cn } from '@/lib/utils';

interface SoundCard {
  id: string;
  type: 'animal' | 'sound';
  animal: AnimalType;
  isFlipped: boolean;
  isMatched: boolean;
}

const animalSoundMap: Record<AnimalType, { sound: SoundType; label: { bm: string; en: string } }> = {
  cat: { sound: 'purr', label: { bm: 'Purrr...', en: 'Purrr...' } },
  bird: { sound: 'chirp', label: { bm: 'Kicau!', en: 'Tweet!' } },
  fish: { sound: 'wave', label: { bm: 'Splash!', en: 'Splash!' } },
  dog: { sound: 'heartbeat-slow', label: { bm: 'Woof!', en: 'Woof!' } },
  turtle: { sound: 'water-drop', label: { bm: 'Plop!', en: 'Plop!' } },
  rabbit: { sound: 'gentle-chime', label: { bm: 'Hop!', en: 'Hop!' } },
};

const gameAnimals: AnimalType[] = ['cat', 'bird', 'fish'];

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const AnimalSoundMatch: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { playSound } = useSound();
  
  const [cards, setCards] = useState<SoundCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<SoundCard[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const initializeGame = useCallback(() => {
    const newCards: SoundCard[] = [];
    
    gameAnimals.forEach(animal => {
      newCards.push({
        id: `animal-${animal}`,
        type: 'animal',
        animal,
        isFlipped: false,
        isMatched: false,
      });
      newCards.push({
        id: `sound-${animal}`,
        type: 'sound',
        animal,
        isFlipped: false,
        isMatched: false,
      });
    });

    setCards(shuffleArray(newCards));
    setSelectedCards([]);
    setMatchCount(0);
    setIsComplete(false);
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const handleCardClick = useCallback((card: SoundCard) => {
    if (isChecking || card.isFlipped || card.isMatched || selectedCards.length >= 2) return;

    playSound('tap');
    
    // Play sound for sound cards
    if (card.type === 'sound') {
      setTimeout(() => {
        playSound(animalSoundMap[card.animal].sound);
      }, 100);
    }

    const updatedCards = cards.map(c => 
      c.id === card.id ? { ...c, isFlipped: true } : c
    );
    setCards(updatedCards);
    
    const newSelected = [...selectedCards, card];
    setSelectedCards(newSelected);

    if (newSelected.length === 2) {
      setIsChecking(true);
      
      setTimeout(() => {
        const [first, second] = newSelected;
        const isMatch = first.animal === second.animal && first.type !== second.type;

        if (isMatch) {
          playSound('success');
          setCards(prev => prev.map(c => 
            c.animal === first.animal ? { ...c, isMatched: true } : c
          ));
          setMatchCount(prev => {
            const newCount = prev + 1;
            if (newCount === gameAnimals.length) {
              setIsComplete(true);
            }
            return newCount;
          });
        } else {
          setCards(prev => prev.map(c => 
            c.id === first.id || c.id === second.id ? { ...c, isFlipped: false } : c
          ));
        }
        
        setSelectedCards([]);
        setIsChecking(false);
      }, 1200);
    }
  }, [cards, selectedCards, isChecking, playSound]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-sky/30 via-pastel-mint/20 to-pastel-lavender/30 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/games')} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-lg text-foreground">
              {language === 'bm' ? 'Padankan Bunyi Haiwan' : 'Animal Sound Match'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Cari pasangan haiwan dan bunyi' : 'Match animals with their sounds'}
            </p>
          </div>
          <SoundToggle />
        </div>
      </div>

      {/* Game Area */}
      <div className="px-5 py-6">
        {/* Progress */}
        <div className="flex justify-center gap-2 mb-6">
          {gameAnimals.map((_, i) => (
            <div 
              key={i}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500",
                i < matchCount 
                  ? "bg-primary/20 text-xl" 
                  : "bg-muted/50"
              )}
            >
              {i < matchCount ? '⭐' : ''}
            </div>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          {cards.map(card => (
            <Card
              key={card.id}
              variant="interactive"
              className={cn(
                "aspect-square transition-all duration-300 cursor-pointer",
                card.isMatched && "opacity-50 scale-95",
                (card.isFlipped || card.isMatched) && "ring-2 ring-primary/30"
              )}
              onClick={() => handleCardClick(card)}
            >
              <CardContent className="p-0 h-full flex items-center justify-center">
                {card.isFlipped || card.isMatched ? (
                  <div className="text-center animate-scale-in">
                    {card.type === 'animal' ? (
                      <span className="text-4xl">{animalEmojis[card.animal]}</span>
                    ) : (
                      <div>
                        <span className="text-2xl">🔊</span>
                        <p className="text-xs mt-1 font-medium text-foreground">
                          {language === 'bm' 
                            ? animalSoundMap[card.animal].label.bm 
                            : animalSoundMap[card.animal].label.en}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pastel-mint to-pastel-lavender flex items-center justify-center">
                    <span className="text-2xl">?</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Completion Message */}
        {isComplete && (
          <div className="mt-8 text-center animate-fade-in">
            <div className="text-4xl mb-4">🎉</div>
            <p className="text-xl font-bold text-foreground mb-2">
              {language === 'bm' ? 'Tahniah!' : 'Well Done!'}
            </p>
            <p className="text-muted-foreground mb-6">
              {language === 'bm' 
                ? 'Anda telah memadankan semua haiwan dengan bunyi mereka!'
                : 'You matched all animals with their sounds!'}
            </p>
            <Button variant="mimi" onClick={initializeGame} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              {language === 'bm' ? 'Main Lagi' : 'Play Again'}
            </Button>
          </div>
        )}

        {/* Instructions */}
        {!isComplete && (
          <p className="text-center text-muted-foreground text-sm mt-8">
            {language === 'bm' 
              ? 'Sentuh kad untuk mendedahkan haiwan atau bunyi. Cari pasangan yang sepadan.'
              : 'Tap cards to reveal animals or sounds. Find the matching pairs.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default AnimalSoundMatch;
