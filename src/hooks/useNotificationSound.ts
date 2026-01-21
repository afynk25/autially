import { useState, useEffect, useCallback } from 'react';

export type NotificationSoundType = 'gentle' | 'chime' | 'bell' | 'soft' | 'nature';

export interface NotificationSoundOption {
  id: NotificationSoundType;
  labelBm: string;
  labelEn: string;
  descriptionBm: string;
  descriptionEn: string;
}

export const NOTIFICATION_SOUNDS: NotificationSoundOption[] = [
  {
    id: 'gentle',
    labelBm: 'Lembut',
    labelEn: 'Gentle',
    descriptionBm: 'Nada tenang untuk peringatan',
    descriptionEn: 'Calm tone for reminders',
  },
  {
    id: 'chime',
    labelBm: 'Loceng Kecil',
    labelEn: 'Chime',
    descriptionBm: 'Bunyi loceng yang halus',
    descriptionEn: 'Soft chime sound',
  },
  {
    id: 'bell',
    labelBm: 'Loceng',
    labelEn: 'Bell',
    descriptionBm: 'Bunyi loceng klasik',
    descriptionEn: 'Classic bell sound',
  },
  {
    id: 'soft',
    labelBm: 'Halus',
    labelEn: 'Soft',
    descriptionBm: 'Nada paling halus',
    descriptionEn: 'Softest tone',
  },
  {
    id: 'nature',
    labelBm: 'Alam',
    labelEn: 'Nature',
    descriptionBm: 'Bunyi burung lembut',
    descriptionEn: 'Gentle bird sound',
  },
];

const STORAGE_KEY = 'autiAlly-notification-sound';
const DEFAULT_SOUND: NotificationSoundType = 'gentle';

// Audio frequencies for different notification sounds (using Web Audio API)
const SOUND_CONFIGS: Record<NotificationSoundType, { frequencies: number[]; durations: number[]; type: OscillatorType }> = {
  gentle: {
    frequencies: [523.25, 659.25, 783.99], // C5, E5, G5 - Major chord
    durations: [200, 200, 400],
    type: 'sine',
  },
  chime: {
    frequencies: [880, 1108.73, 1318.51], // A5, C#6, E6
    durations: [150, 150, 300],
    type: 'sine',
  },
  bell: {
    frequencies: [587.33, 739.99, 880], // D5, F#5, A5
    durations: [100, 100, 500],
    type: 'triangle',
  },
  soft: {
    frequencies: [392, 493.88], // G4, B4
    durations: [300, 500],
    type: 'sine',
  },
  nature: {
    frequencies: [1046.5, 1318.51, 1567.98, 1318.51], // C6, E6, G6, E6 - Bird-like
    durations: [100, 100, 100, 200],
    type: 'sine',
  },
};

export const useNotificationSound = () => {
  const [selectedSound, setSelectedSound] = useState<NotificationSoundType>(DEFAULT_SOUND);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  // Load saved preference
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && NOTIFICATION_SOUNDS.some(s => s.id === saved)) {
      setSelectedSound(saved as NotificationSoundType);
    }
  }, []);

  // Initialize AudioContext on first interaction
  const initAudioContext = useCallback(() => {
    if (!audioContext) {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      setAudioContext(ctx);
      return ctx;
    }
    return audioContext;
  }, [audioContext]);

  // Play a preview of the selected sound
  const playSound = useCallback(async (soundType: NotificationSoundType) => {
    try {
      const ctx = initAudioContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const config = SOUND_CONFIGS[soundType];
      let startTime = ctx.currentTime;

      config.frequencies.forEach((freq, index) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = config.type;
        oscillator.frequency.setValueAtTime(freq, startTime);

        // Smooth envelope
        const duration = config.durations[index] / 1000;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);

        startTime += duration * 0.8; // Slight overlap for smoothness
      });
    } catch (error) {
      console.error('Error playing notification sound:', error);
    }
  }, [initAudioContext]);

  // Save preference and play preview
  const selectSound = useCallback((soundType: NotificationSoundType) => {
    setSelectedSound(soundType);
    localStorage.setItem(STORAGE_KEY, soundType);
    playSound(soundType);
  }, [playSound]);

  // Get current sound config for service worker
  const getSoundConfig = useCallback(() => {
    return {
      sound: selectedSound,
      config: SOUND_CONFIGS[selectedSound],
    };
  }, [selectedSound]);

  return {
    selectedSound,
    selectSound,
    playSound,
    getSoundConfig,
    sounds: NOTIFICATION_SOUNDS,
  };
};
