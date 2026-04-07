import React, { useState, useRef, useEffect } from 'react';
import { Timer, Play, Pause, RotateCcw, Brain, Clock, Target, Info, Heart, Volume2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface FocusActivity {
  id: string;
  title: {
    bm: string;
    en: string;
  };
  description: {
    bm: string;
    en: string;
  };
  duration: number; // minutes
  steps: {
    bm: string[];
    en: string[];
  };
  icon: string;
}

const focusActivities: FocusActivity[] = [
  {
    id: 'pomodoro-mini',
    title: { bm: 'Fokus Mini', en: 'Mini Focus' },
    description: { bm: '5 minit fokus, 2 minit rehat', en: '5 min focus, 2 min break' },
    duration: 5,
    steps: {
      bm: ['Pilih satu tugasan', 'Tetapkan pemasa 5 minit', 'Fokus sehingga bunyi loceng', 'Rehat 2 minit'],
      en: ['Choose one task', 'Set 5-minute timer', 'Focus until bell', 'Rest 2 minutes']
    },
    icon: '🎯'
  },
  {
    id: 'body-break',
    title: { bm: 'Rehat Badan', en: 'Body Break' },
    description: { bm: 'Pergerakan ringkas untuk reset', en: 'Quick movement to reset' },
    duration: 2,
    steps: {
      bm: ['5 jumping jack perlahan', 'Regangkan tangan ke atas', 'Pusing bahu 5 kali', 'Tarik nafas dalam 3 kali'],
      en: ['5 slow jumping jacks', 'Stretch arms up high', 'Roll shoulders 5 times', '3 deep breaths']
    },
    icon: '🏃'
  },
  {
    id: 'visual-timer',
    title: { bm: 'Pemasa Visual', en: 'Visual Timer' },
    description: { bm: 'Lihat masa berlalu', en: 'See time passing' },
    duration: 10,
    steps: {
      bm: ['Gunakan pemasa di bawah', 'Warna berubah mengikut masa', 'Apabila hijau → selesai!'],
      en: ['Use timer below', 'Color changes with time', 'When green → done!']
    },
    icon: '⏰'
  },
  {
    id: 'one-thing',
    title: { bm: 'Satu Benda Sahaja', en: 'One Thing Only' },
    description: { bm: 'Elakkan multitasking', en: 'Avoid multitasking' },
    duration: 3,
    steps: {
      bm: ['Tulis satu benda untuk buat', 'Letakkan senarai di depan mata', 'Selesaikan sebelum perkara lain'],
      en: ['Write one thing to do', 'Put list in front of eyes', 'Complete before anything else']
    },
    icon: '📝'
  },
];

const ADHDSupportModule: React.FC = () => {
  const { language } = useLanguage();
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 minutes default
  const [timerDuration, setTimerDuration] = useState(300);
  const [isMetronomeOn, setIsMetronomeOn] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const metronomeIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activity = focusActivities.find(a => a.id === selectedActivity);

  // Timer logic
  const startTimer = (minutes: number) => {
    const seconds = minutes * 60;
    setTimerDuration(seconds);
    setTimerSeconds(seconds);
    setTimerActive(true);
  };

  const toggleTimer = () => {
    setTimerActive(!timerActive);
  };

  const resetTimer = () => {
    setTimerActive(false);
    setTimerSeconds(timerDuration);
  };

  useEffect(() => {
    if (timerActive && timerSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            // Play completion sound
            playCompletionSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerActive, timerSeconds]);

  // Completion sound
  const playCompletionSound = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.frequency.value = 440; // A4 note - gentle
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.5);
  };

  // Gentle metronome for focus
  const toggleMetronome = () => {
    if (isMetronomeOn) {
      if (metronomeIntervalRef.current) {
        clearInterval(metronomeIntervalRef.current);
      }
      setIsMetronomeOn(false);
    } else {
      setIsMetronomeOn(true);
      playMetronomeTick();
      metronomeIntervalRef.current = setInterval(playMetronomeTick, 1000); // 60 BPM - very slow
    }
  };

  const playMetronomeTick = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.frequency.value = 300; // Low, soft tone
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.1);
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (metronomeIntervalRef.current) {
        clearInterval(metronomeIntervalRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const timerProgress = timerDuration > 0 ? ((timerDuration - timerSeconds) / timerDuration) * 100 : 0;
  const timerColor = timerProgress < 50 ? 'bg-pastel-mint' : timerProgress < 80 ? 'bg-amber-400' : 'bg-primary';

  return (
    <div className="space-y-4">
      {/* Intro Card */}
      <Card className="border-pastel-lavender/50 bg-pastel-lavender/10">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Brain className="w-5 h-5 text-calm-purple flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground mb-1">
                {language === 'bm' ? 'Sokongan Fokus ADHD' : 'ADHD Focus Support'}
              </p>
              <p className="text-xs text-muted-foreground">
                {language === 'bm' 
                  ? 'Aktiviti ringkas untuk membantu fokus dan mengawal impuls dengan lembut.'
                  : 'Simple activities to help with focus and gentle impulse control.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visual Timer */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Timer className="w-4 h-4" />
            {language === 'bm' ? 'Pemasa Visual' : 'Visual Timer'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Timer Display */}
          <div className="text-center">
            <div className={cn(
              "text-5xl font-bold py-6 rounded-2xl transition-all duration-500",
              timerSeconds === 0 ? "bg-pastel-mint/30 text-sage-dark" : 
              timerActive ? "bg-pastel-peach/30 text-foreground" : "bg-muted text-muted-foreground"
            )}>
              {formatTime(timerSeconds)}
            </div>
            <Progress value={timerProgress} className="mt-4 h-3" />
          </div>

          {/* Quick Time Buttons */}
          <div className="flex gap-2 justify-center">
            {[2, 5, 10, 15].map((mins) => (
              <Button
                key={mins}
                variant="outline"
                size="sm"
                onClick={() => startTimer(mins)}
                disabled={timerActive}
              >
                {mins} {language === 'bm' ? 'min' : 'min'}
              </Button>
            ))}
          </div>

          {/* Timer Controls */}
          <div className="flex gap-2 justify-center">
            <Button
              variant={timerActive ? 'destructive' : 'mimi'}
              size="lg"
              onClick={toggleTimer}
              disabled={timerSeconds === 0}
              className="gap-2"
            >
              {timerActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {timerActive ? (language === 'bm' ? 'Jeda' : 'Pause') : (language === 'bm' ? 'Mula' : 'Start')}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={resetTimer}
              className="h-12 w-12"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>

          {timerSeconds === 0 && (
            <div className="text-center py-3 bg-pastel-mint/20 rounded-xl animate-pulse-gentle">
              <p className="text-lg font-semibold text-sage-dark">
                {language === 'bm' ? '🎉 Hebat! Masa tamat!' : '🎉 Great job! Time\'s up!'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gentle Focus Sound */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            {language === 'bm' ? 'Bunyi Fokus Lembut' : 'Gentle Focus Sound'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Detik perlahan untuk membantu fokus (60 BPM)'
                : 'Slow tick to help focus (60 BPM)'}
            </p>
            <Button
              variant={isMetronomeOn ? 'mimi' : 'outline'}
              size="sm"
              onClick={toggleMetronome}
              className="gap-2"
            >
              {isMetronomeOn ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isMetronomeOn ? (language === 'bm' ? 'Berhenti' : 'Stop') : (language === 'bm' ? 'Main' : 'Play')}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {language === 'bm' 
              ? '🔇 Tiada bunyi kuat atau pantas. Berhenti bila-bila masa.'
              : '🔇 No loud or fast sounds. Stop anytime.'}
          </p>
        </CardContent>
      </Card>

      {/* Focus Activities */}
      <div>
        <h3 className="text-base font-semibold mb-3">
          {language === 'bm' ? 'Aktiviti Fokus' : 'Focus Activities'}
        </h3>
        <div className="space-y-3">
          {focusActivities.map((act) => (
            <Card 
              key={act.id}
              className={cn(
                "cursor-pointer transition-all duration-300",
                selectedActivity === act.id && "ring-2 ring-primary"
              )}
              onClick={() => setSelectedActivity(selectedActivity === act.id ? null : act.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{act.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{act.title[language]}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-pastel-mint/50 text-sage-dark">
                        {act.duration} {language === 'bm' ? 'min' : 'min'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{act.description[language]}</p>
                  </div>
                </div>
                
                {selectedActivity === act.id && (
                  <div className="mt-4 pt-4 border-t border-border animate-fade-in">
                    <p className="text-sm font-medium mb-2">
                      {language === 'bm' ? '📝 Langkah:' : '📝 Steps:'}
                    </p>
                    <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
                      {act.steps[language].map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                    <Button
                      variant="mimi"
                      size="sm"
                      className="mt-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        startTimer(act.duration);
                      }}
                    >
                      <Timer className="w-4 h-4 mr-2" />
                      {language === 'bm' ? 'Mulakan Pemasa' : 'Start Timer'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Impulse Control Tip */}
      <Card className="border-pastel-peach/50 bg-pastel-peach/10">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Target className="w-5 h-5 text-soft-coral flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground mb-1">
                {language === 'bm' ? 'Tip Kawalan Impuls' : 'Impulse Control Tip'}
              </p>
              <p className="text-xs text-muted-foreground">
                {language === 'bm' 
                  ? 'Ajar teknik "Berhenti, Fikir, Bertindak". Kira hingga 5 sebelum bertindak balas.'
                  : 'Teach "Stop, Think, Act". Count to 5 before responding.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gentle Reminder */}
      <Card className="border-pastel-lavender/50 bg-pastel-lavender/10">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-calm-purple flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Kemajuan nampak berbeza untuk setiap anak. Kekal sabar dan konsisten.'
                : 'Progress looks different for every child. Stay patient and consistent.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ADHDSupportModule;
