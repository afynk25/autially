import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface ColorItem {
  id: string;
  color: string;
  colorName: { bm: string; en: string };
  matched: boolean;
}

const colorPairs = [
  { color: 'hsl(0 60% 75%)', colorName: { bm: 'Merah', en: 'Red' } },
  { color: 'hsl(200 60% 75%)', colorName: { bm: 'Biru', en: 'Blue' } },
  { color: 'hsl(120 40% 70%)', colorName: { bm: 'Hijau', en: 'Green' } },
  { color: 'hsl(45 70% 75%)', colorName: { bm: 'Kuning', en: 'Yellow' } },
  { color: 'hsl(280 50% 75%)', colorName: { bm: 'Ungu', en: 'Purple' } },
  { color: 'hsl(30 60% 75%)', colorName: { bm: 'Oren', en: 'Orange' } },
];

const ColorMatch: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [items, setItems] = useState<ColorItem[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [matchedCount, setMatchedCount] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  const initializeGame = () => {
    // Use only 4 colors for simpler game
    const selectedColors = colorPairs.slice(0, 4);
    const cards: ColorItem[] = [];
    
    selectedColors.forEach((c, index) => {
      // Add two cards for each color
      cards.push({
        id: `${index}-a`,
        color: c.color,
        colorName: c.colorName,
        matched: false,
      });
      cards.push({
        id: `${index}-b`,
        color: c.color,
        colorName: c.colorName,
        matched: false,
      });
    });

    // Shuffle cards gently
    const shuffled = cards.sort(() => Math.random() - 0.5);
    setItems(shuffled);
    setSelected(null);
    setMatchedCount(0);
    setShowCelebration(false);
  };

  useEffect(() => {
    initializeGame();
  }, []);

  const handleCardClick = (item: ColorItem) => {
    if (item.matched) return;

    if (!selected) {
      // First selection
      setSelected(item.id);
    } else if (selected !== item.id) {
      // Second selection
      const firstItem = items.find(i => i.id === selected);
      
      if (firstItem && firstItem.color === item.color) {
        // Match found!
        setItems(prev => prev.map(i => 
          i.color === item.color ? { ...i, matched: true } : i
        ));
        setMatchedCount(prev => prev + 1);
        
        // Check if all matched
        if (matchedCount + 1 >= 4) {
          setTimeout(() => setShowCelebration(true), 500);
        }
      }
      
      setSelected(null);
    }
  };

  const isSelected = (id: string) => selected === id;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-lavender/30 via-pastel-cream to-pastel-peach/20 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/games')} className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-lg text-foreground">
                {language === 'bm' ? 'Padankan Warna' : 'Match Colors'}
              </h1>
              <p className="text-xs text-muted-foreground">
                {language === 'bm' ? 'Cari pasangan warna yang sama' : 'Find matching color pairs'}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={initializeGame} className="rounded-full">
            <RefreshCw className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Game Grid */}
      <div className="px-6 py-8">
        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          {items.map((item, index) => (
            <button
              key={item.id}
              onClick={() => handleCardClick(item)}
              disabled={item.matched}
              className={cn(
                "aspect-square rounded-3xl border-4 transition-all duration-500",
                "focus:outline-none focus:ring-4 focus:ring-primary/30",
                "touch-target flex items-center justify-center",
                item.matched 
                  ? "opacity-40 scale-95 border-transparent" 
                  : isSelected(item.id)
                    ? "border-primary scale-105 shadow-glow"
                    : "border-white/50 hover:scale-102 shadow-card"
              )}
              style={{ 
                backgroundColor: item.color,
                animationDelay: `${index * 100}ms`
              }}
            >
              {item.matched && (
                <span className="text-4xl">✓</span>
              )}
            </button>
          ))}
        </div>

        {/* Progress indicator - gentle */}
        <div className="mt-8 text-center">
          <p className="text-muted-foreground">
            {language === 'bm' 
              ? `${matchedCount} daripada 4 pasangan dijumpai` 
              : `${matchedCount} of 4 pairs found`}
          </p>
        </div>
      </div>

      {/* Celebration overlay */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="text-center p-8">
            <div className="text-6xl mb-4">🌟</div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {language === 'bm' ? 'Bagus sekali!' : 'Wonderful!'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {language === 'bm' 
                ? 'Anda berjaya memadankan semua warna.' 
                : 'You matched all the colors.'}
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="soft" onClick={initializeGame}>
                {language === 'bm' ? 'Main lagi' : 'Play again'}
              </Button>
              <Button variant="mimi" onClick={() => navigate('/games')}>
                {language === 'bm' ? 'Selesai' : 'Done'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ColorMatch;
