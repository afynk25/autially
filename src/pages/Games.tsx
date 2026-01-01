import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Brain, Sparkles, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { cn } from '@/lib/utils';

interface Game {
  id: string;
  title: { bm: string; en: string };
  description: { bm: string; en: string };
  icon: string;
  path: string;
  category: 'regulation' | 'learning' | 'lifeskills';
  requiredPlan: 'free' | 'basic' | 'expert';
}

const games: Game[] = [
  // Regulation Games
  {
    id: 'breathing-bubble',
    title: { bm: 'Gelembung Pernafasan', en: 'Breathing Bubble' },
    description: { bm: 'Ikut gelembung dengan bunyi lembut', en: 'Follow the bubble with gentle sounds' },
    icon: '🫧',
    path: '/games/breathing-bubble',
    category: 'regulation',
    requiredPlan: 'free',
  },
  {
    id: 'calm-waves',
    title: { bm: 'Ombak Tenang', en: 'Calm Waves' },
    description: { bm: 'Sentuh untuk bunyi ombak lembut', en: 'Touch for gentle wave sounds' },
    icon: '🌊',
    path: '/games/calm-waves',
    category: 'regulation',
    requiredPlan: 'free',
  },
  {
    id: 'animal-breathing',
    title: { bm: 'Pernafasan Haiwan', en: 'Animal Breathing' },
    description: { bm: 'Bernafas bersama rakan haiwan', en: 'Breathe with animal friends' },
    icon: '🐱',
    path: '/games/animal-breathing',
    category: 'regulation',
    requiredPlan: 'free',
  },
  {
    id: 'gentle-touch',
    title: { bm: 'Sentuhan Lembut', en: 'Gentle Touch' },
    description: { bm: 'Sentuh haiwan dengan bunyi menenangkan', en: 'Touch animals with calming sounds' },
    icon: '🐰',
    path: '/games/gentle-touch',
    category: 'regulation',
    requiredPlan: 'basic',
  },
  // Learning Games
  {
    id: 'animal-sound-match',
    title: { bm: 'Padankan Bunyi Haiwan', en: 'Animal Sound Match' },
    description: { bm: 'Padankan haiwan dengan bunyi mereka', en: 'Match animals with their sounds' },
    icon: '🔊',
    path: '/games/animal-sound-match',
    category: 'learning',
    requiredPlan: 'basic',
  },
  {
    id: 'color-match',
    title: { bm: 'Padankan Warna', en: 'Match Colors' },
    description: { bm: 'Cari pasangan warna yang sama', en: 'Find matching color pairs' },
    icon: '🎨',
    path: '/games/color-match',
    category: 'learning',
    requiredPlan: 'basic',
  },
  // Life Skills Games
  {
    id: 'life-skills',
    title: { bm: 'Urutan Kemahiran', en: 'Life Skills Sequence' },
    description: { bm: 'Susun langkah dengan bantuan penyu', en: 'Arrange steps with turtle helper' },
    icon: '🐢',
    path: '/games/life-skills',
    category: 'lifeskills',
    requiredPlan: 'expert',
  },
];

const categoryInfo = {
  regulation: {
    title: { bm: 'Permainan Regulasi', en: 'Regulation Games' },
    description: { bm: 'Bantu tenangkan sistem saraf', en: 'Help calm the nervous system' },
    icon: Heart,
    color: 'pastel-mint',
  },
  learning: {
    title: { bm: 'Permainan Pembelajaran', en: 'Learning Games' },
    description: { bm: 'Pembelajaran tanpa tekanan', en: 'Low-pressure learning' },
    icon: Brain,
    color: 'pastel-lavender',
  },
  lifeskills: {
    title: { bm: 'Kemahiran Hidup', en: 'Life Skills' },
    description: { bm: 'Sokongan rutin harian', en: 'Daily routine support' },
    icon: Sparkles,
    color: 'pastel-peach',
  },
};

const planOrder = { free: 0, basic: 1, expert: 2 };

const Games: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { profile } = useFirestoreProfile();
  
  const userPlan = profile.subscription || 'free';

  const canAccess = (requiredPlan: 'free' | 'basic' | 'expert') => {
    return planOrder[userPlan] >= planOrder[requiredPlan];
  };

  const handleGameClick = (game: Game) => {
    if (canAccess(game.requiredPlan)) {
      navigate(game.path);
    } else {
      navigate('/subscription');
    }
  };

  const categories: ('regulation' | 'learning' | 'lifeskills')[] = ['regulation', 'learning', 'lifeskills'];

  return (
    <div className="min-h-screen bg-gradient-sky-mint pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-bold text-xl text-foreground">
              {language === 'bm' ? 'Permainan Terapeutik' : 'Therapeutic Games'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Tenang, selamat, dan menyeronokkan' : 'Calm, safe, and enjoyable'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 py-6 space-y-8">
        {categories.map((category, catIndex) => {
          const info = categoryInfo[category];
          const Icon = info.icon;
          const categoryGames = games.filter(g => g.category === category);

          return (
            <div key={category} className="animate-slide-up" style={{ animationDelay: `${catIndex * 100}ms` }}>
              {/* Category Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center",
                  `bg-${info.color}/50`
                )} style={{ backgroundColor: `hsl(var(--${info.color}) / 0.5)` }}>
                  <Icon className="w-5 h-5 text-foreground" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {language === 'bm' ? info.title.bm : info.title.en}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {language === 'bm' ? info.description.bm : info.description.en}
                  </p>
                </div>
              </div>

              {/* Games Grid */}
              <div className="grid grid-cols-1 gap-3">
                {categoryGames.map((game, index) => {
                  const isLocked = !canAccess(game.requiredPlan);
                  
                  return (
                    <Card
                      key={game.id}
                      variant={isLocked ? 'outline' : 'interactive'}
                      className={cn(
                        "transition-all duration-300",
                        isLocked && "opacity-60"
                      )}
                      onClick={() => handleGameClick(game)}
                    >
                      <CardContent className="p-5 flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-card flex items-center justify-center text-3xl shadow-soft">
                          {game.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-base font-semibold text-foreground">
                            {language === 'bm' ? game.title.bm : game.title.en}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {language === 'bm' ? game.description.bm : game.description.en}
                          </p>
                        </div>
                        {isLocked ? (
                          <div className="flex items-center gap-1 bg-muted px-3 py-1.5 rounded-full">
                            <Lock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground capitalize">
                              {game.requiredPlan}
                            </span>
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-lg">▶</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Info card */}
        <Card variant="calm" className="mt-8">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground text-center">
              {language === 'bm' 
                ? '🌟 Permainan ini direka untuk menenangkan dan menyokong, bukan untuk memberi tekanan. Tiada skor, tiada masa, tiada salah atau betul.'
                : '🌟 These games are designed to calm and support, not to pressure. No scores, no timers, no right or wrong.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Games;
