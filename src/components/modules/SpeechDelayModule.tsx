import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, ChevronRight, Info, Heart, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface WordItem {
  word: {
    bm: string;
    en: string;
  };
  phonetic: string;
  category: 'basic' | 'needs' | 'social';
}

interface PhraseItem {
  phrase: {
    bm: string;
    en: string;
  };
  context: {
    bm: string;
    en: string;
  };
}

const singleWords: WordItem[] = [
  { word: { bm: 'Mama', en: 'Mama' }, phonetic: 'ma-ma', category: 'basic' },
  { word: { bm: 'Papa', en: 'Papa' }, phonetic: 'pa-pa', category: 'basic' },
  { word: { bm: 'Makan', en: 'Eat' }, phonetic: 'ma-kan', category: 'needs' },
  { word: { bm: 'Minum', en: 'Drink' }, phonetic: 'mi-num', category: 'needs' },
  { word: { bm: 'Lagi', en: 'More' }, phonetic: 'la-gi', category: 'needs' },
  { word: { bm: 'Berhenti', en: 'Stop' }, phonetic: 'ber-hen-ti', category: 'social' },
  { word: { bm: 'Tolong', en: 'Help' }, phonetic: 'to-long', category: 'needs' },
  { word: { bm: 'Ya', en: 'Yes' }, phonetic: 'ya', category: 'social' },
  { word: { bm: 'Tidak', en: 'No' }, phonetic: 'ti-dak', category: 'social' },
];

const shortPhrases: PhraseItem[] = [
  { 
    phrase: { bm: 'Saya nak air', en: 'I want water' },
    context: { bm: 'Ketika dahaga', en: 'When thirsty' }
  },
  { 
    phrase: { bm: 'Jom main', en: "Let's play" },
    context: { bm: 'Ajak bermain', en: 'Inviting to play' }
  },
  { 
    phrase: { bm: 'Dah habis', en: 'All done' },
    context: { bm: 'Selesai aktiviti', en: 'Finished activity' }
  },
  { 
    phrase: { bm: 'Tolong saya', en: 'Help me' },
    context: { bm: 'Minta bantuan', en: 'Asking for help' }
  },
  { 
    phrase: { bm: 'Saya suka', en: 'I like it' },
    context: { bm: 'Menyatakan suka', en: 'Expressing like' }
  },
];

const SpeechDelayModule: React.FC = () => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'words' | 'phrases'>('words');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'basic' | 'needs' | 'social'>('all');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isAudioReady, setIsAudioReady] = useState(false);
  
  // Use refs for persistent speech synthesis management
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isMountedRef = useRef(true);
  const retryCountRef = useRef(0);

  const filteredWords = selectedCategory === 'all' 
    ? singleWords 
    : singleWords.filter(w => w.category === selectedCategory);

  // Initialize speech synthesis on mount (required for mobile)
  useEffect(() => {
    isMountedRef.current = true;
    
    // Warm up speech synthesis - this helps on mobile browsers
    if ('speechSynthesis' in window) {
      // Load voices (some browsers need this)
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          setIsAudioReady(true);
        }
      };
      
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
      
      // Some browsers need a silent utterance to unlock audio
      const silentUtterance = new SpeechSynthesisUtterance('');
      silentUtterance.volume = 0;
      window.speechSynthesis.speak(silentUtterance);
      window.speechSynthesis.cancel();
    }
    
    return () => {
      isMountedRef.current = false;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Speak word function with proper mobile handling
  const speakWord = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) {
      setAudioError(language === 'bm' ? 'Audio tidak disokong' : 'Audio not supported');
      toast.error(language === 'bm' ? 'Audio tidak disokong pada peranti ini' : 'Audio not supported on this device');
      return;
    }

    setAudioError(null);

    // Cancel any ongoing speech first - SYNCHRONOUSLY
    window.speechSynthesis.cancel();
    
    // Small delay to ensure cancel completes (helps on Android)
    setTimeout(() => {
      if (!isMountedRef.current) return;
      
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.7; // Slow and clear
        utterance.pitch = 1;
        utterance.volume = 0.8;
        utterance.lang = language === 'bm' ? 'ms-MY' : 'en-US';
        
        // Try to find appropriate voice
        const voices = window.speechSynthesis.getVoices();
        const targetLang = language === 'bm' ? 'ms' : 'en';
        const matchingVoice = voices.find(v => v.lang.startsWith(targetLang)) 
          || voices.find(v => v.lang.startsWith('en'));
        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }
        
        utterance.onstart = () => {
          if (isMountedRef.current) {
            setIsSpeaking(true);
            setCurrentWord(text);
            retryCountRef.current = 0;
          }
        };
        
        utterance.onend = () => {
          if (isMountedRef.current) {
            setIsSpeaking(false);
            setCurrentWord(null);
          }
        };
        
        utterance.onerror = (event) => {
          console.warn('Speech synthesis error:', event.error);
          if (isMountedRef.current) {
            setIsSpeaking(false);
            setCurrentWord(null);
            
            // Retry once on certain errors
            if (event.error === 'interrupted' && retryCountRef.current < 1) {
              retryCountRef.current++;
              setTimeout(() => speakWord(text), 100);
              return;
            }
            
            if (event.error !== 'canceled') {
              setAudioError(language === 'bm' ? 'Ketuk sekali lagi' : 'Tap again');
            }
          }
        };
        
        utteranceRef.current = utterance;
        
        // Speak SYNCHRONOUSLY in the user interaction context
        window.speechSynthesis.speak(utterance);
        
        // Workaround for Chrome Android bug where speech stops after 15 seconds
        // Resume speech if it gets paused
        const resumeCheck = setInterval(() => {
          if (!isMountedRef.current || !window.speechSynthesis.speaking) {
            clearInterval(resumeCheck);
            return;
          }
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        }, 300);
        
        // Clear interval after max expected duration
        setTimeout(() => clearInterval(resumeCheck), 10000);
        
      } catch (error) {
        console.error('Speech synthesis error:', error);
        setAudioError(language === 'bm' ? 'Ketuk sekali lagi' : 'Tap again');
        setIsSpeaking(false);
        setCurrentWord(null);
      }
    }, 10); // Very short delay, but helps with Android
  }, [language]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setCurrentWord(null);
    setAudioError(null);
  }, []);

  // Handle button click - must be synchronous for mobile audio policy
  const handleAudioClick = useCallback((e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (isSpeaking && currentWord === text) {
      stopSpeaking();
    } else {
      speakWord(text);
    }
  }, [isSpeaking, currentWord, stopSpeaking, speakWord]);

  const handleCardClick = useCallback((text: string) => {
    speakWord(text);
  }, [speakWord]);

  const categoryLabels = {
    all: { bm: 'Semua', en: 'All' },
    basic: { bm: 'Asas', en: 'Basic' },
    needs: { bm: 'Keperluan', en: 'Needs' },
    social: { bm: 'Sosial', en: 'Social' },
  };

  return (
    <div className="space-y-4">
      {/* Safety Notice */}
      <Card className="border-pastel-lavender/50 bg-pastel-lavender/10">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-pastel-lavender/30 flex items-center justify-center flex-shrink-0">
              <Info className="w-4 h-4 text-calm-purple" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {language === 'bm' 
                ? 'Pertuturan berkembang pada kadar berbeza. Ini adalah sokongan, bukan diagnosis. Ikut rentak anak anda.'
                : 'Speech develops at different speeds. This is support, not a diagnosis. Follow your child\'s pace.'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tab Selector */}
      <div className="flex gap-2">
        <Button
          variant={activeTab === 'words' ? 'mimi' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('words')}
          className="flex-1"
        >
          {language === 'bm' ? 'Perkataan Tunggal' : 'Single Words'}
        </Button>
        <Button
          variant={activeTab === 'phrases' ? 'mimi' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('phrases')}
          className="flex-1"
        >
          {language === 'bm' ? 'Frasa Pendek' : 'Short Phrases'}
        </Button>
      </div>

      {activeTab === 'words' && (
        <>
          {/* Category Filter */}
          <div className="flex gap-2 flex-wrap">
            {Object.entries(categoryLabels).map(([key, label]) => (
              <Button
                key={key}
                variant={selectedCategory === key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(key as typeof selectedCategory)}
                className="text-xs"
              >
                {label[language]}
              </Button>
            ))}
          </div>

          {/* Words Grid */}
          <div className="grid grid-cols-2 gap-3">
            {filteredWords.map((item, index) => {
              const isCurrentlyPlaying = isSpeaking && currentWord === item.word[language];
              const hasError = audioError && currentWord === item.word[language];
              
              return (
                <Card 
                  key={index}
                  className={cn(
                    "cursor-pointer transition-all duration-300 hover:scale-102 active:scale-95",
                    isCurrentlyPlaying && "ring-2 ring-primary",
                    hasError && "animate-shake"
                  )}
                  onClick={() => handleCardClick(item.word[language])}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-foreground mb-1">
                      {item.word[language]}
                    </div>
                    <div className="text-xs text-muted-foreground italic mb-2">
                      [{item.phonetic}]
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "w-10 h-10 rounded-full bg-pastel-mint/30 touch-manipulation",
                        hasError && "bg-destructive/20"
                      )}
                      onClick={(e) => handleAudioClick(e, item.word[language])}
                    >
                      {hasError ? (
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      ) : isCurrentlyPlaying ? (
                        <Pause className="w-5 h-5 text-primary" />
                      ) : (
                        <Volume2 className="w-5 h-5 text-primary" />
                      )}
                    </Button>
                    {hasError && (
                      <p className="text-xs text-destructive mt-1">{audioError}</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {activeTab === 'phrases' && (
        <div className="space-y-3">
          {shortPhrases.map((item, index) => {
            const isCurrentlyPlaying = isSpeaking && currentWord === item.phrase[language];
            const hasError = audioError && currentWord === item.phrase[language];
            
            return (
              <Card 
                key={index}
                className={cn(
                  "cursor-pointer transition-all duration-300 active:scale-98",
                  isCurrentlyPlaying && "ring-2 ring-primary",
                  hasError && "animate-shake"
                )}
                onClick={() => handleCardClick(item.phrase[language])}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="text-lg font-semibold text-foreground">
                        {item.phrase[language]}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {item.context[language]}
                      </div>
                      {hasError && (
                        <p className="text-xs text-destructive mt-1">{audioError}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "w-12 h-12 rounded-full bg-pastel-mint/30 flex-shrink-0 touch-manipulation",
                        hasError && "bg-destructive/20"
                      )}
                      onClick={(e) => handleAudioClick(e, item.phrase[language])}
                    >
                      {hasError ? (
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      ) : isCurrentlyPlaying ? (
                        <Pause className="w-5 h-5 text-primary" />
                      ) : (
                        <Play className="w-5 h-5 text-primary" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Daily Practice Tip */}
      <Card className="border-pastel-peach/50 bg-pastel-peach/10">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-soft-coral flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground mb-1">
                {language === 'bm' ? 'Tip Latihan Harian' : 'Daily Practice Tip'}
              </p>
              <p className="text-xs text-muted-foreground">
                {language === 'bm' 
                  ? 'Latihan 5-10 minit sehari sudah memadai. Berhenti bila anak nampak penat atau kurang berminat.'
                  : '5-10 minutes of practice daily is enough. Stop when your child looks tired or loses interest.'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audio Control Notice */}
      <p className="text-xs text-center text-muted-foreground">
        {language === 'bm' 
          ? '🔊 Audio adalah pilihan. Berhenti jika anak berasa tidak selesa.'
          : '🔊 Audio is optional. Stop if your child feels uncomfortable.'}
      </p>
    </div>
  );
};

export default SpeechDelayModule;
