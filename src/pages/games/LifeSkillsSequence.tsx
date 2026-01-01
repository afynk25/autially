import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Bath, Utensils, Shirt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface RoutineStep {
  id: string;
  order: number;
  text: { bm: string; en: string };
  icon: string;
}

interface Routine {
  id: string;
  title: { bm: string; en: string };
  icon: React.ElementType;
  steps: RoutineStep[];
}

const routines: Routine[] = [
  {
    id: 'bathing',
    title: { bm: 'Mandi', en: 'Bathing' },
    icon: Bath,
    steps: [
      { id: 'b1', order: 1, text: { bm: 'Buka pakaian', en: 'Take off clothes' }, icon: '👕' },
      { id: 'b2', order: 2, text: { bm: 'Masuk bilik mandi', en: 'Enter bathroom' }, icon: '🚿' },
      { id: 'b3', order: 3, text: { bm: 'Basahkan badan', en: 'Wet your body' }, icon: '💧' },
      { id: 'b4', order: 4, text: { bm: 'Sapu sabun', en: 'Apply soap' }, icon: '🧼' },
      { id: 'b5', order: 5, text: { bm: 'Bilas bersih', en: 'Rinse clean' }, icon: '🌊' },
      { id: 'b6', order: 6, text: { bm: 'Lap badan', en: 'Dry yourself' }, icon: '🛁' },
    ],
  },
  {
    id: 'eating',
    title: { bm: 'Makan', en: 'Eating' },
    icon: Utensils,
    steps: [
      { id: 'e1', order: 1, text: { bm: 'Basuh tangan', en: 'Wash hands' }, icon: '🧼' },
      { id: 'e2', order: 2, text: { bm: 'Duduk di meja', en: 'Sit at table' }, icon: '🪑' },
      { id: 'e3', order: 3, text: { bm: 'Ambil sudu/garpu', en: 'Take spoon/fork' }, icon: '🥄' },
      { id: 'e4', order: 4, text: { bm: 'Makan perlahan', en: 'Eat slowly' }, icon: '🍽️' },
      { id: 'e5', order: 5, text: { bm: 'Minum air', en: 'Drink water' }, icon: '🥤' },
      { id: 'e6', order: 6, text: { bm: 'Lap mulut', en: 'Wipe mouth' }, icon: '😊' },
    ],
  },
  {
    id: 'dressing',
    title: { bm: 'Berpakaian', en: 'Getting Dressed' },
    icon: Shirt,
    steps: [
      { id: 'd1', order: 1, text: { bm: 'Pilih pakaian', en: 'Choose clothes' }, icon: '👕' },
      { id: 'd2', order: 2, text: { bm: 'Pakai seluar dalam', en: 'Put on underwear' }, icon: '🩲' },
      { id: 'd3', order: 3, text: { bm: 'Pakai seluar', en: 'Put on pants' }, icon: '👖' },
      { id: 'd4', order: 4, text: { bm: 'Pakai baju', en: 'Put on shirt' }, icon: '👔' },
      { id: 'd5', order: 5, text: { bm: 'Pakai stokin', en: 'Put on socks' }, icon: '🧦' },
      { id: 'd6', order: 6, text: { bm: 'Siap!', en: 'Ready!' }, icon: '✨' },
    ],
  },
];

const LifeSkillsSequence: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null);
  const [shuffledSteps, setShuffledSteps] = useState<RoutineStep[]>([]);
  const [arrangedSteps, setArrangedSteps] = useState<RoutineStep[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const startRoutine = (routine: Routine) => {
    setSelectedRoutine(routine);
    const shuffled = [...routine.steps].sort(() => Math.random() - 0.5);
    setShuffledSteps(shuffled);
    setArrangedSteps([]);
    setShowSuccess(false);
  };

  const handleStepClick = (step: RoutineStep) => {
    // Check if this is the next correct step
    const nextOrder = arrangedSteps.length + 1;
    
    if (step.order === nextOrder) {
      // Correct step!
      setArrangedSteps(prev => [...prev, step]);
      setShuffledSteps(prev => prev.filter(s => s.id !== step.id));
      
      // Check if complete
      if (nextOrder === selectedRoutine?.steps.length) {
        setTimeout(() => setShowSuccess(true), 500);
      }
    }
    // No negative feedback for wrong selection - just ignore
  };

  const resetGame = () => {
    if (selectedRoutine) {
      startRoutine(selectedRoutine);
    }
  };

  const goBack = () => {
    if (selectedRoutine) {
      setSelectedRoutine(null);
    } else {
      navigate('/games');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-peach/30 via-pastel-cream to-pastel-mint/20 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={goBack} className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-lg text-foreground">
                {language === 'bm' ? 'Urutan Kemahiran' : 'Life Skills Sequence'}
              </h1>
              <p className="text-xs text-muted-foreground">
                {selectedRoutine 
                  ? (language === 'bm' ? selectedRoutine.title.bm : selectedRoutine.title.en)
                  : (language === 'bm' ? 'Susun langkah-langkah' : 'Arrange the steps')}
              </p>
            </div>
          </div>
          {selectedRoutine && (
            <Button variant="ghost" size="icon" onClick={resetGame} className="rounded-full">
              <RefreshCw className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Routine Selection */}
      {!selectedRoutine && (
        <div className="px-6 py-8 space-y-4">
          <p className="text-center text-muted-foreground mb-6">
            {language === 'bm' ? 'Pilih aktiviti untuk dipelajari:' : 'Choose an activity to learn:'}
          </p>
          
          {routines.map((routine, index) => {
            const Icon = routine.icon;
            return (
              <Card 
                key={routine.id} 
                variant="interactive"
                className="animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => startRoutine(routine)}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-pastel-peach/50 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {language === 'bm' ? routine.title.bm : routine.title.en}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {routine.steps.length} {language === 'bm' ? 'langkah' : 'steps'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Game Area */}
      {selectedRoutine && !showSuccess && (
        <div className="px-6 py-6">
          {/* Arranged steps */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground mb-3">
              {language === 'bm' ? 'Urutan anda:' : 'Your sequence:'}
            </p>
            <div className="space-y-2 min-h-[200px]">
              {arrangedSteps.map((step, index) => (
                <Card key={step.id} variant="calm" className="animate-scale-in">
                  <CardContent className="p-4 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-pastel-mint flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <span className="text-2xl">{step.icon}</span>
                    <span className="text-foreground">
                      {language === 'bm' ? step.text.bm : step.text.en}
                    </span>
                  </CardContent>
                </Card>
              ))}
              
              {arrangedSteps.length < selectedRoutine.steps.length && (
                <div className="border-2 border-dashed border-muted rounded-2xl p-4 text-center text-muted-foreground">
                  {language === 'bm' ? 'Pilih langkah seterusnya...' : 'Select the next step...'}
                </div>
              )}
            </div>
          </div>

          {/* Available steps */}
          <div>
            <p className="text-sm text-muted-foreground mb-3">
              {language === 'bm' ? 'Pilih langkah:' : 'Select a step:'}
            </p>
            <div className="flex flex-wrap gap-3">
              {shuffledSteps.map(step => (
                <Button
                  key={step.id}
                  variant="emoji"
                  size="lg"
                  className="flex-grow basis-[45%] justify-start gap-3 h-auto py-4"
                  onClick={() => handleStepClick(step)}
                >
                  <span className="text-2xl">{step.icon}</span>
                  <span className="text-sm text-left">
                    {language === 'bm' ? step.text.bm : step.text.en}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Success overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in">
          <div className="text-center p-8">
            <div className="text-6xl mb-4">🌈</div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {language === 'bm' ? 'Hebat!' : 'Amazing!'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {language === 'bm' 
                ? 'Anda telah menyusun semua langkah dengan betul.' 
                : 'You arranged all the steps correctly.'}
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="soft" onClick={resetGame}>
                {language === 'bm' ? 'Cuba lagi' : 'Try again'}
              </Button>
              <Button variant="mimi" onClick={() => setSelectedRoutine(null)}>
                {language === 'bm' ? 'Aktiviti lain' : 'Other activities'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LifeSkillsSequence;
