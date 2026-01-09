import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Cloud, Wind, Waves, Info, Sparkles, Heart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface SensoryActivity {
  id: string;
  title: {
    bm: string;
    en: string;
  };
  description: {
    bm: string;
    en: string;
  };
  type: 'calming' | 'alerting' | 'organizing';
  materials: {
    bm: string[];
    en: string[];
  };
  steps: {
    bm: string[];
    en: string[];
  };
  icon: string;
}

const sensoryActivities: SensoryActivity[] = [
  {
    id: 'deep-pressure',
    title: { bm: 'Tekanan Dalam', en: 'Deep Pressure' },
    description: { bm: 'Menenangkan sistem saraf', en: 'Calms the nervous system' },
    type: 'calming',
    materials: { bm: ['Selimut berat', 'Bantal'], en: ['Weighted blanket', 'Pillows'] },
    steps: {
      bm: ['Balut anak dengan lembut', 'Biarkan 5-10 minit', 'Tanya jika selesa'],
      en: ['Gently wrap child', 'Allow 5-10 minutes', 'Ask if comfortable']
    },
    icon: '🧸'
  },
  {
    id: 'water-play',
    title: { bm: 'Main Air', en: 'Water Play' },
    description: { bm: 'Aktiviti sensori taktil', en: 'Tactile sensory activity' },
    type: 'organizing',
    materials: { bm: ['Bekas air', 'Mainan terapung'], en: ['Water container', 'Floating toys'] },
    steps: {
      bm: ['Isi bekas dengan air suam', 'Biarkan anak bermain bebas', 'Tambah mainan jika mahu'],
      en: ['Fill container with warm water', 'Let child play freely', 'Add toys if desired']
    },
    icon: '💧'
  },
  {
    id: 'playdough',
    title: { bm: 'Doh Main', en: 'Playdough' },
    description: { bm: 'Membina kemahiran motor halus', en: 'Builds fine motor skills' },
    type: 'organizing',
    materials: { bm: ['Doh main', 'Acuan'], en: ['Playdough', 'Molds'] },
    steps: {
      bm: ['Berikan doh kepada anak', 'Tunjuk cara menekan dan memadat', 'Biar kreativiti mengalir'],
      en: ['Give playdough to child', 'Show pressing and squeezing', 'Let creativity flow']
    },
    icon: '🎨'
  },
  {
    id: 'gentle-swing',
    title: { bm: 'Buaian Lembut', en: 'Gentle Swinging' },
    description: { bm: 'Menenangkan vestibular', en: 'Vestibular calming' },
    type: 'calming',
    materials: { bm: ['Buaian atau hammock'], en: ['Swing or hammock'] },
    steps: {
      bm: ['Buai dengan perlahan', 'Rentak yang konsisten', 'Hentikan bila diminta'],
      en: ['Swing slowly', 'Keep consistent rhythm', 'Stop when asked']
    },
    icon: '🌙'
  },
  {
    id: 'music-movement',
    title: { bm: 'Muzik & Gerakan', en: 'Music & Movement' },
    description: { bm: 'Merangsang dengan terkawal', en: 'Controlled stimulation' },
    type: 'alerting',
    materials: { bm: ['Pembesar suara', 'Ruang terbuka'], en: ['Speaker', 'Open space'] },
    steps: {
      bm: ['Pilih muzik lembut', 'Ikut rentak bersama', 'Kurangkan jika overstimulasi'],
      en: ['Choose soft music', 'Follow rhythm together', 'Reduce if overstimulated']
    },
    icon: '🎵'
  },
];

const typeLabels = {
  calming: { bm: 'Menenangkan', en: 'Calming', color: 'bg-pastel-lavender/50 text-calm-purple' },
  alerting: { bm: 'Merangsang', en: 'Alerting', color: 'bg-pastel-peach/50 text-accent-foreground' },
  organizing: { bm: 'Mengatur', en: 'Organizing', color: 'bg-pastel-mint/50 text-sage-dark' },
};

const SensoryRegulationModule: React.FC = () => {
  const { language } = useLanguage();
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([50]);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedSound, setSelectedSound] = useState<'rain' | 'wind' | 'waves' | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const activity = sensoryActivities.find(a => a.id === selectedActivity);

  // White noise generator using Web Audio API
  const createNoiseBuffer = (type: 'rain' | 'wind' | 'waves') => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    
    const ctx = audioContextRef.current;
    const bufferSize = ctx.sampleRate * 3; // 3 seconds buffer
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Generate different noise patterns
    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate;
      let sample = Math.random() * 2 - 1;
      
      if (type === 'rain') {
        sample *= 0.3 * (1 + 0.2 * Math.sin(t * 0.5));
      } else if (type === 'wind') {
        sample *= 0.2 * (1 + 0.4 * Math.sin(t * 0.2));
      } else if (type === 'waves') {
        sample *= 0.25 * (1 + 0.5 * Math.sin(t * 0.15));
      }
      
      data[i] = sample;
    }
    
    return buffer;
  };

  const playSound = (type: 'rain' | 'wind' | 'waves') => {
    stopSound();
    
    const ctx = audioContextRef.current || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    audioContextRef.current = ctx;
    
    const buffer = createNoiseBuffer(type);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    
    const gainNode = ctx.createGain();
    gainNode.gain.value = isMuted ? 0 : volume[0] / 100 * 0.5;
    
    source.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    source.start();
    noiseNodeRef.current = source;
    gainNodeRef.current = gainNode;
    
    setIsPlaying(true);
    setSelectedSound(type);
  };

  const stopSound = () => {
    if (noiseNodeRef.current) {
      noiseNodeRef.current.stop();
      noiseNodeRef.current.disconnect();
      noiseNodeRef.current = null;
    }
    setIsPlaying(false);
    setSelectedSound(null);
  };

  // Update volume
  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : volume[0] / 100 * 0.5;
    }
  }, [volume, isMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSound();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const soundOptions = [
    { id: 'rain', icon: Cloud, label: { bm: 'Hujan Ringan', en: 'Light Rain' } },
    { id: 'wind', icon: Wind, label: { bm: 'Angin Lembut', en: 'Soft Wind' } },
    { id: 'waves', icon: Waves, label: { bm: 'Ombak Tenang', en: 'Calm Waves' } },
  ];

  return (
    <div className="space-y-4">
      {/* Understanding Section */}
      <Card className="border-pastel-mint/50 bg-pastel-mint/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="w-4 h-4" />
            {language === 'bm' ? 'Fahami Keperluan Sensori' : 'Understanding Sensory Needs'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
              <p className="font-medium text-red-700 dark:text-red-400">
                {language === 'bm' ? '😰 Terlalu Sensitif' : '😰 Overload Signs'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {language === 'bm' 
                  ? 'Tutup telinga, elak sentuhan, menangis'
                  : 'Covers ears, avoids touch, crying'}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <p className="font-medium text-blue-700 dark:text-blue-400">
                {language === 'bm' ? '🔍 Mencari Rangsangan' : '🔍 Seeking Signs'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {language === 'bm' 
                  ? 'Banyak bergerak, sentuh benda, bising'
                  : 'Lots of movement, touching things, noisy'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calming Sounds - Optional */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            {language === 'bm' ? 'Bunyi Tenang (Pilihan)' : 'Calming Sounds (Optional)'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            {soundOptions.map((sound) => (
              <Button
                key={sound.id}
                variant={selectedSound === sound.id ? 'mimi' : 'outline'}
                size="sm"
                className="flex-1 gap-1"
                onClick={() => {
                  if (selectedSound === sound.id && isPlaying) {
                    stopSound();
                  } else {
                    playSound(sound.id as 'rain' | 'wind' | 'waves');
                  }
                }}
              >
                {selectedSound === sound.id && isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <sound.icon className="w-4 h-4" />
                )}
                <span className="text-xs">{sound.label[language]}</span>
              </Button>
            ))}
          </div>
          
          {isPlaying && (
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                className="h-8 w-8"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
              <Slider
                value={volume}
                onValueChange={setVolume}
                max={100}
                step={1}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={stopSound}
                className="text-destructive"
              >
                {language === 'bm' ? 'Berhenti' : 'Stop'}
              </Button>
            </div>
          )}
          
          <p className="text-xs text-muted-foreground text-center">
            {language === 'bm' 
              ? '🔇 Bunyi tidak akan bermain sendiri. Berhenti bila-bila masa.'
              : '🔇 Audio will not auto-play. Stop anytime.'}
          </p>
        </CardContent>
      </Card>

      {/* Activities */}
      <div>
        <h3 className="text-base font-semibold mb-3">
          {language === 'bm' ? 'Aktiviti Rumah Mudah' : 'Easy Home Activities'}
        </h3>
        <div className="space-y-3">
          {sensoryActivities.map((act) => (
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
                      <span className={cn("text-xs px-2 py-0.5 rounded-full", typeLabels[act.type].color)}>
                        {typeLabels[act.type][language]}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{act.description[language]}</p>
                  </div>
                </div>
                
                {selectedActivity === act.id && (
                  <div className="mt-4 pt-4 border-t border-border space-y-3 animate-fade-in">
                    <div>
                      <p className="text-sm font-medium mb-1">
                        {language === 'bm' ? '📦 Bahan:' : '📦 Materials:'}
                      </p>
                      <ul className="text-sm text-muted-foreground list-disc list-inside">
                        {act.materials[language].map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">
                        {language === 'bm' ? '📝 Langkah:' : '📝 Steps:'}
                      </p>
                      <ol className="text-sm text-muted-foreground list-decimal list-inside">
                        {act.steps[language].map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Gentle Reminder */}
      <Card className="border-pastel-lavender/50 bg-pastel-lavender/10">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Heart className="w-5 h-5 text-calm-purple flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Setiap anak berbeza. Perhatikan respon anak anda dan sesuaikan mengikut keperluan mereka.'
                : 'Every child is different. Watch your child\'s responses and adjust to their needs.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SensoryRegulationModule;
