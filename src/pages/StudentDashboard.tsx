import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bot, Cat, Zap, Smile, HelpCircle, Coffee, Play, Users, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

type SkinType = 'robot' | 'cat' | 'superhero';

interface SkinConfig {
  id: SkinType;
  icon: React.ReactNode;
  emoji: string;
  label: { en: string; bm: string };
  color: string;
  bg: string;
  greeting: { en: string; bm: string };
}

const SKINS: SkinConfig[] = [
  {
    id: 'robot',
    icon: <Bot className="w-6 h-6" />,
    emoji: '🤖',
    label: { en: 'Robot Friend', bm: 'Kawan Robot' },
    color: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-200',
    greeting: { en: "Beep boop! Let's learn together!", bm: 'Bip bup! Jom belajar bersama!' },
  },
  {
    id: 'cat',
    icon: <Cat className="w-6 h-6" />,
    emoji: '🐱',
    label: { en: 'Cat Buddy', bm: 'Teman Kucing' },
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
    greeting: { en: 'Meow! Ready to explore?', bm: 'Meow! Sedia untuk belajar?' },
  },
  {
    id: 'superhero',
    icon: <Zap className="w-6 h-6" />,
    emoji: '🦸',
    label: { en: 'Superhero', bm: 'Wira Super' },
    color: 'text-purple-600',
    bg: 'bg-purple-50 border-purple-200',
    greeting: { en: "You're super! Let's go!", bm: 'Kamu hebat! Jom mula!' },
  },
];

const EMOTIONS = [
  {
    id: 'happy',
    emoji: '😊',
    label: { en: "I'm Happy", bm: 'Saya Gembira' },
    color: 'from-emerald-400 to-emerald-500',
    ring: 'ring-emerald-300',
  },
  {
    id: 'confused',
    emoji: '😕',
    label: { en: "I'm Confused", bm: 'Saya Keliru' },
    color: 'from-amber-400 to-amber-500',
    ring: 'ring-amber-300',
  },
  {
    id: 'break',
    emoji: '😌',
    label: { en: 'I Need a Break', bm: 'Saya Perlu Rehat' },
    color: 'from-sky-400 to-sky-500',
    ring: 'ring-sky-300',
  },
];

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedSkin, setSelectedSkin] = useState<SkinType>('robot');
  const [activeEmotion, setActiveEmotion] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentSkin = SKINS.find((s) => s.id === selectedSkin)!;
  const t = (obj: { en: string; bm: string }) => (language === 'bm' ? obj.bm : obj.en);

  const handleEmotion = (id: string) => {
    setActiveEmotion(id);
    setTimeout(() => setActiveEmotion(null), 2000);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: 'Lexend, Nunito, sans-serif' }}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/app')} className="shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-2xl">{currentSkin.emoji}</span>
          <div className="min-w-0">
            <h1 className="text-base font-bold truncate">
              {language === 'bm' ? 'Kelas Digital Saya' : 'My Digital Class'}
            </h1>
            <p className="text-xs text-muted-foreground truncate">{t(currentSkin.greeting)}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="shrink-0 text-xs gap-1"
        >
          {currentSkin.emoji}
          <span className="hidden sm:inline">{language === 'bm' ? 'Tukar' : 'Skin'}</span>
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Skin Selector Sidebar */}
        {sidebarOpen && (
          <aside className="w-56 border-r border-border bg-card p-4 flex flex-col gap-3 shrink-0 animate-in slide-in-from-left-4">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
              {language === 'bm' ? 'Pilih Rupa' : 'Choose Skin'}
            </h2>
            {SKINS.map((skin) => (
              <button
                key={skin.id}
                onClick={() => {
                  setSelectedSkin(skin.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left',
                  selectedSkin === skin.id
                    ? `${skin.bg} border-current ${skin.color} shadow-sm`
                    : 'border-transparent hover:bg-muted/50'
                )}
              >
                <span className="text-2xl">{skin.emoji}</span>
                <span className="text-sm font-semibold">{t(skin.label)}</span>
              </button>
            ))}
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          {/* Avatar Section */}
          <div className="flex justify-center py-4">
            <div
              className={cn(
                'w-24 h-24 rounded-full flex items-center justify-center text-5xl border-4 transition-all duration-500',
                currentSkin.bg
              )}
            >
              {currentSkin.emoji}
            </div>
          </div>

          {/* Video Player Area */}
          <div className="px-4 pb-3">
            <Card className="overflow-hidden border-2 border-border/60">
              <div className="relative aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                <div className="text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <Play className="w-8 h-8 text-primary ml-1" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {language === 'bm' ? 'Kelas Digital Langsung' : 'Live Digital Class'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {language === 'bm' ? 'Kelas seterusnya pada 10:00 AM' : 'Next class at 10:00 AM'}
                    </p>
                  </div>
                </div>
                {/* Live badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-destructive text-destructive-foreground text-xs font-bold px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  LIVE
                </div>
                {/* Viewers */}
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-card/80 backdrop-blur text-xs font-medium px-2.5 py-1 rounded-full">
                  <Users className="w-3 h-3" />
                  12
                </div>
              </div>
              <CardContent className="p-3 flex gap-2">
                <Button variant="soft" size="sm" className="flex-1 text-xs gap-1.5">
                  <Play className="w-4 h-4" />
                  {language === 'bm' ? 'Sertai Kelas' : 'Join Class'}
                </Button>
                <Button variant="outline" size="sm" className="flex-1 text-xs gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  {language === 'bm' ? 'Jadual' : 'Schedule'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Emotion Buttons */}
          <div className="px-4 pb-6 mt-auto">
            <p className="text-xs font-semibold text-muted-foreground text-center mb-3 uppercase tracking-wider">
              {language === 'bm' ? 'Bagaimana perasaan anda?' : 'How are you feeling?'}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {EMOTIONS.map((emotion) => (
                <button
                  key={emotion.id}
                  onClick={() => handleEmotion(emotion.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all duration-300',
                    activeEmotion === emotion.id
                      ? `bg-gradient-to-b ${emotion.color} text-white border-transparent scale-105 shadow-lg ring-4 ${emotion.ring}/30`
                      : 'bg-card border-border hover:border-primary/30 hover:shadow-md active:scale-95'
                  )}
                >
                  <span className="text-3xl">{emotion.emoji}</span>
                  <span className="text-xs font-bold leading-tight text-center">{t(emotion.label)}</span>
                </button>
              ))}
            </div>
            {activeEmotion && (
              <p className="text-center text-sm text-primary font-medium mt-3 animate-in fade-in zoom-in-95">
                {activeEmotion === 'happy' && (language === 'bm' ? '🎉 Bagus! Teruskan belajar!' : '🎉 Great! Keep learning!')}
                {activeEmotion === 'confused' && (language === 'bm' ? '💡 Tak apa, cikgu akan bantu!' : "💡 That's okay, teacher will help!")}
                {activeEmotion === 'break' && (language === 'bm' ? '🌿 Tarik nafas... rehat sekejap.' : '🌿 Take a breath... rest a moment.')}
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
