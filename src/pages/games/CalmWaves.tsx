import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSound } from '@/contexts/SoundContext';
import SoundToggle from '@/components/games/SoundToggle';
import { cn } from '@/lib/utils';

interface Wave {
  id: number;
  x: number;
  y: number;
  opacity: number;
}

const CalmWaves: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { playSound } = useSound();
  const [waves, setWaves] = useState<Wave[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  const addWave = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const newWave: Wave = {
      id: nextId.current++,
      x,
      y,
      opacity: 1,
    };

    setWaves(prev => [...prev, newWave]);
    playSound('wave');

    // Remove wave after animation
    setTimeout(() => {
      setWaves(prev => prev.filter(w => w.id !== newWave.id));
    }, 4000);
  };

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    
    if ('touches' in e) {
      Array.from(e.touches).forEach(touch => {
        addWave(touch.clientX, touch.clientY);
      });
    } else {
      addWave(e.clientX, e.clientY);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-blue via-pastel-sky to-pastel-mint/30 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/games')} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-lg text-foreground">
              {language === 'bm' ? 'Ombak Tenang' : 'Calm Waves'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Sentuh untuk mencipta ombak lembut' : 'Touch to create gentle waves'}
            </p>
          </div>
          <SoundToggle />
        </div>
      </div>

      {/* Wave Canvas */}
      <div 
        ref={containerRef}
        className="relative w-full h-[70vh] overflow-hidden cursor-pointer touch-none"
        onClick={handleInteraction}
        onTouchStart={handleInteraction}
        onTouchMove={handleInteraction}
      >
        {/* Background gradient layers */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-pastel-blue/20 to-pastel-mint/30" />
        
        {/* Ambient waves */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-pastel-mint/40 to-transparent animate-breathe" />
        
        {/* Interactive waves */}
        {waves.map(wave => (
          <div
            key={wave.id}
            className="absolute pointer-events-none"
            style={{
              left: wave.x,
              top: wave.y,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Multiple expanding rings */}
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="absolute rounded-full border-2 border-pastel-mint/60"
                style={{
                  width: 20,
                  height: 20,
                  left: -10,
                  top: -10,
                  animation: `waveExpand 4s ease-out ${i * 0.3}s forwards`,
                }}
              />
            ))}
          </div>
        ))}

        {/* Instruction overlay */}
        {waves.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center animate-pulse-gentle">
              <div className="w-20 h-20 rounded-full bg-white/30 mx-auto mb-4 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-pastel-mint/50" />
              </div>
              <p className="text-lg text-foreground/70">
                {language === 'bm' ? 'Sentuh di mana-mana' : 'Touch anywhere'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Encouragement */}
      <div className="px-6 py-4 text-center">
        <p className="text-muted-foreground text-sm">
          {language === 'bm' 
            ? 'Perhatikan ombak bergerak perlahan-lahan. Rasakan ketenangan.' 
            : 'Watch the waves move slowly. Feel the calmness.'}
        </p>
      </div>

      <style>{`
        @keyframes waveExpand {
          0% {
            width: 20px;
            height: 20px;
            left: -10px;
            top: -10px;
            opacity: 0.8;
          }
          100% {
            width: 300px;
            height: 300px;
            left: -150px;
            top: -150px;
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default CalmWaves;
