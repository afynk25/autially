import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Users, BookOpen, Eye, EyeOff, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

type SkinType = 'robot' | 'cat' | 'superhero';

interface SkinConfig {
  id: SkinType;
  emoji: string;
  label: { en: string; bm: string };
  accent: string;
  bg: string;
  border: string;
  overlayGradient: string;
  greeting: { en: string; bm: string };
}

const SKINS: SkinConfig[] = [
  {
    id: 'robot',
    emoji: '🤖',
    label: { en: 'Robot Buddy', bm: 'Kawan Robot' },
    accent: 'text-sky-600',
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    overlayGradient: 'from-sky-400/20 via-transparent to-sky-400/20',
    greeting: { en: "Beep boop! Let's learn!", bm: 'Bip bup! Jom belajar!' },
  },
  {
    id: 'cat',
    emoji: '🐱',
    label: { en: 'Cat Buddy', bm: 'Teman Kucing' },
    accent: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    overlayGradient: 'from-amber-400/20 via-transparent to-amber-400/20',
    greeting: { en: 'Meow! Ready to explore?', bm: 'Meow! Sedia belajar?' },
  },
  {
    id: 'superhero',
    emoji: '🦸',
    label: { en: 'Superhero', bm: 'Wira Super' },
    accent: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    overlayGradient: 'from-violet-400/20 via-transparent to-violet-400/20',
    greeting: { en: "You're super! Let's go!", bm: 'Kamu hebat! Jom!' },
  },
];

const REACTIONS = [
  {
    id: 'highfive',
    emoji: '🖐️',
    label: { en: 'High Five', bm: 'Tepuk Tangan' },
    animation: '✨',
    color: 'from-emerald-400 to-teal-500',
    ring: 'ring-emerald-300',
    feedback: { en: '🎉 High Five! Awesome!', bm: '🎉 Tepuk Tangan! Hebat!' },
  },
  {
    id: 'understand',
    emoji: '💡',
    label: { en: 'I Understand', bm: 'Saya Faham' },
    animation: '⭐',
    color: 'from-amber-400 to-yellow-500',
    ring: 'ring-amber-300',
    feedback: { en: '💡 Great job understanding!', bm: '💡 Bagus, anda faham!' },
  },
  {
    id: 'break',
    emoji: '🛑',
    label: { en: 'Need a Break', bm: 'Perlu Rehat' },
    animation: '🌿',
    color: 'from-sky-400 to-blue-500',
    ring: 'ring-sky-300',
    feedback: { en: '🌿 Take a deep breath...', bm: '🌿 Tarik nafas dalam...' },
  },
];

const VOLUME_LABELS = [
  { en: '🔇 Quiet', bm: '🔇 Senyap' },
  { en: '🔉 Medium', bm: '🔉 Sederhana' },
  { en: '🔊 Safe', bm: '🔊 Selamat' },
];

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedSkin, setSelectedSkin] = useState<SkinType>('robot');
  const [focusMode, setFocusMode] = useState(false);
  const [volume, setVolume] = useState([50]);
  const [activeReaction, setActiveReaction] = useState<string | null>(null);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; emoji: string; x: number }[]>([]);

  const currentSkin = SKINS.find((s) => s.id === selectedSkin)!;
  const t = (obj: { en: string; bm: string }) => (language === 'bm' ? obj.bm : obj.en);

  const volumeLevel = volume[0] < 33 ? 0 : volume[0] < 66 ? 1 : 2;

  const triggerReaction = useCallback((id: string) => {
    const reaction = REACTIONS.find((r) => r.id === id);
    if (!reaction) return;
    setActiveReaction(id);

    // Spawn floating emojis
    const newEmojis = Array.from({ length: 5 }, (_, i) => ({
      id: Date.now() + i,
      emoji: reaction.animation,
      x: 15 + Math.random() * 70,
    }));
    setFloatingEmojis((prev) => [...prev, ...newEmojis]);

    setTimeout(() => setActiveReaction(null), 2500);
    setTimeout(() => setFloatingEmojis((prev) => prev.filter((e) => !newEmojis.some((n) => n.id === e.id))), 2000);
  }, []);

  // Auto-dismiss focus mode hint
  useEffect(() => {
    if (focusMode) {
      const timeout = setTimeout(() => {}, 3000);
      return () => clearTimeout(timeout);
    }
  }, [focusMode]);

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col transition-colors duration-700',
        focusMode ? 'bg-slate-900' : 'bg-background'
      )}
      style={{ fontFamily: 'Lexend, Nunito, sans-serif' }}
    >
      {/* Floating Emoji Animations */}
      {floatingEmojis.map((fe) => (
        <div
          key={fe.id}
          className="fixed z-50 text-3xl pointer-events-none animate-bounce"
          style={{
            left: `${fe.x}%`,
            bottom: '20%',
            animation: 'floatUp 1.8s ease-out forwards',
          }}
        >
          {fe.emoji}
        </div>
      ))}

      <style>{`
        @keyframes floatUp {
          0% { opacity: 1; transform: translateY(0) scale(1); }
          70% { opacity: 1; transform: translateY(-120px) scale(1.3); }
          100% { opacity: 0; transform: translateY(-200px) scale(0.8); }
        }
        @keyframes skinPulse {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.3; }
        }
      `}</style>

      {/* Header — hidden in focus mode */}
      {!focusMode && (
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
            size="icon"
            onClick={() => setFocusMode(true)}
            className="shrink-0"
            title={language === 'bm' ? 'Mod Fokus' : 'Focus Mode'}
          >
            <Eye className="w-4 h-4" />
          </Button>
        </header>
      )}

      {/* Focus mode exit button */}
      {focusMode && (
        <button
          onClick={() => setFocusMode(false)}
          className="fixed top-4 right-4 z-40 bg-white/10 backdrop-blur text-white rounded-full p-3 hover:bg-white/20 transition-all"
          title={language === 'bm' ? 'Keluar Mod Fokus' : 'Exit Focus Mode'}
        >
          <EyeOff className="w-5 h-5" />
        </button>
      )}

      <div className={cn('flex flex-1 overflow-hidden', focusMode && 'items-center justify-center')}>
        {/* Skin Selector Sidebar — hidden in focus mode */}
        {!focusMode && (
          <aside className="hidden sm:flex w-52 border-r border-border bg-card/50 p-4 flex-col gap-3 shrink-0">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
              {language === 'bm' ? '🎮 Pilih Kawan Belajar' : '🎮 Choose Learning Buddy'}
            </h2>
            {SKINS.map((skin) => (
              <button
                key={skin.id}
                onClick={() => setSelectedSkin(skin.id)}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-2xl border-2 transition-all text-left',
                  selectedSkin === skin.id
                    ? `${skin.bg} ${skin.border} ${skin.accent} shadow-sm scale-[1.02]`
                    : 'border-transparent hover:bg-muted/50 active:scale-95'
                )}
              >
                <span className="text-3xl">{skin.emoji}</span>
                <span className="text-sm font-semibold">{t(skin.label)}</span>
              </button>
            ))}

            {/* Volume Sensitivity */}
            <div className="mt-4 space-y-2">
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <Volume2 className="w-3.5 h-3.5 inline mr-1" />
                {language === 'bm' ? 'Kelantangan' : 'Volume'}
              </h2>
              <Slider
                value={volume}
                onValueChange={setVolume}
                max={100}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-center font-medium text-muted-foreground">
                {t(VOLUME_LABELS[volumeLevel])}
              </p>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className={cn('flex-1 flex flex-col overflow-y-auto', focusMode && 'max-w-3xl w-full px-4')}>
          {/* Mobile Skin Selector — hidden in focus mode */}
          {!focusMode && (
            <div className="sm:hidden px-4 pt-3">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                🎮 {language === 'bm' ? 'Pilih Kawan Belajar' : 'Choose Learning Buddy'}
              </p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {SKINS.map((skin) => (
                  <button
                    key={skin.id}
                    onClick={() => setSelectedSkin(skin.id)}
                    className={cn(
                      'flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all',
                      selectedSkin === skin.id
                        ? `${skin.bg} ${skin.border} ${skin.accent} shadow-sm`
                        : 'border-transparent bg-muted/30 active:scale-95'
                    )}
                  >
                    <span className="text-3xl">{skin.emoji}</span>
                    <span className="text-[10px] font-bold leading-tight text-center">{t(skin.label)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Video Player Area with Avatar Skin Overlay */}
          <div className={cn('px-4', focusMode ? 'pb-4' : 'pb-3')}>
            <Card className={cn(
              'overflow-hidden border-2 transition-all duration-500',
              focusMode ? 'border-white/10 shadow-2xl' : 'border-border/60'
            )}>
              <div className="relative aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center overflow-hidden">
                {/* Avatar Skin Overlay Frame */}
                <div className={cn(
                  'absolute inset-0 pointer-events-none z-10 transition-all duration-700',
                  `bg-gradient-to-r ${currentSkin.overlayGradient}`
                )} />

                {/* Corner avatar decorations */}
                <div className="absolute top-3 left-14 z-10 text-3xl opacity-60" style={{ animation: 'skinPulse 3s ease-in-out infinite' }}>
                  {currentSkin.emoji}
                </div>
                <div className="absolute bottom-3 right-3 z-10 text-3xl opacity-60" style={{ animation: 'skinPulse 3s ease-in-out infinite 1.5s' }}>
                  {currentSkin.emoji}
                </div>

                {/* Themed border glow */}
                <div className={cn(
                  'absolute inset-0 pointer-events-none z-10 rounded-sm',
                  `border-4 ${currentSkin.border} opacity-40`
                )} />

                {/* Video Placeholder */}
                <div className="text-center space-y-3 relative z-0">
                  <div className={cn(
                    'w-16 h-16 rounded-full flex items-center justify-center mx-auto transition-colors duration-500',
                    focusMode ? 'bg-white/10' : 'bg-primary/10'
                  )}>
                    <Play className={cn('w-8 h-8 ml-1', focusMode ? 'text-white/80' : 'text-primary')} />
                  </div>
                  <div>
                    <p className={cn('text-sm font-bold', focusMode ? 'text-white' : 'text-foreground')}>
                      {language === 'bm' ? 'Kelas Digital Langsung' : 'Live Digital Class'}
                    </p>
                    <p className={cn('text-xs mt-1', focusMode ? 'text-white/60' : 'text-muted-foreground')}>
                      {language === 'bm' ? 'Kelas seterusnya pada 10:00 AM' : 'Next class at 10:00 AM'}
                    </p>
                  </div>
                </div>

                {/* Live badge */}
                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-destructive text-destructive-foreground text-xs font-bold px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  LIVE
                </div>
                {/* Viewers */}
                <div className={cn(
                  'absolute top-3 right-3 z-20 flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full',
                  focusMode ? 'bg-white/10 text-white/80' : 'bg-card/80 backdrop-blur'
                )}>
                  <Users className="w-3 h-3" />
                  12
                </div>
              </div>

              {!focusMode && (
                <CardContent className="p-3 flex gap-2">
                  <Button variant="default" size="sm" className="flex-1 text-xs gap-1.5 rounded-xl">
                    <Play className="w-4 h-4" />
                    {language === 'bm' ? 'Sertai Kelas' : 'Join Class'}
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 text-xs gap-1.5 rounded-xl">
                    <BookOpen className="w-4 h-4" />
                    {language === 'bm' ? 'Jadual' : 'Schedule'}
                  </Button>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Mobile Volume — hidden in focus mode */}
          {!focusMode && (
            <div className="sm:hidden px-4 pb-3">
              <div className="flex items-center gap-3 bg-muted/30 rounded-2xl p-3">
                <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
                <Slider
                  value={volume}
                  onValueChange={setVolume}
                  max={100}
                  step={1}
                  className="flex-1"
                />
                <span className="text-xs font-medium text-muted-foreground w-16 text-right">
                  {t(VOLUME_LABELS[volumeLevel])}
                </span>
              </div>
            </div>
          )}

          {/* Reaction Buttons */}
          {!focusMode && (
            <div className="px-4 pb-6 mt-auto">
              <p className="text-xs font-semibold text-muted-foreground text-center mb-3 uppercase tracking-wider">
                {language === 'bm' ? 'Beritahu cikgu anda' : 'Tell your teacher'}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {REACTIONS.map((reaction) => (
                  <button
                    key={reaction.id}
                    onClick={() => triggerReaction(reaction.id)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all duration-300 min-h-[100px] justify-center',
                      activeReaction === reaction.id
                        ? `bg-gradient-to-b ${reaction.color} text-white border-transparent scale-105 shadow-lg ring-4 ${reaction.ring}/30`
                        : 'bg-card border-border hover:border-primary/30 hover:shadow-md active:scale-95'
                    )}
                  >
                    <span className="text-4xl">{reaction.emoji}</span>
                    <span className="text-xs font-bold leading-tight text-center">{t(reaction.label)}</span>
                  </button>
                ))}
              </div>
              {activeReaction && (
                <p className="text-center text-sm text-primary font-medium mt-3 animate-fade-in">
                  {t(REACTIONS.find((r) => r.id === activeReaction)!.feedback)}
                </p>
              )}
            </div>
          )}

          {/* Focus mode minimal reaction */}
          {focusMode && (
            <div className="flex justify-center gap-4 pb-6">
              {REACTIONS.map((reaction) => (
                <button
                  key={reaction.id}
                  onClick={() => triggerReaction(reaction.id)}
                  className={cn(
                    'w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all',
                    activeReaction === reaction.id
                      ? 'bg-white/20 scale-110 ring-2 ring-white/30'
                      : 'bg-white/5 hover:bg-white/10 active:scale-90'
                  )}
                >
                  {reaction.emoji}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
