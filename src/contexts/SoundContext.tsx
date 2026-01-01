import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

interface SoundContextType {
  isSoundEnabled: boolean;
  volume: number;
  toggleSound: () => void;
  setVolume: (volume: number) => void;
  playSound: (type: SoundType) => void;
  stopAllSounds: () => void;
}

export type SoundType = 
  | 'inhale' 
  | 'exhale' 
  | 'hold'
  | 'wave' 
  | 'success' 
  | 'tap'
  | 'purr'
  | 'chirp'
  | 'gentle-chime'
  | 'water-drop'
  | 'wind'
  | 'heartbeat-slow';

const SoundContext = createContext<SoundContextType | undefined>(undefined);

// Create gentle sounds using Web Audio API
const createAudioContext = () => {
  return new (window.AudioContext || (window as any).webkitAudioContext)();
};

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSoundEnabled, setIsSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('autiAlly-sound-enabled');
    return saved !== null ? saved === 'true' : true;
  });
  
  const [volume, setVolumeState] = useState(() => {
    const saved = localStorage.getItem('autiAlly-sound-volume');
    return saved !== null ? parseFloat(saved) : 0.3; // Default low volume
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const activeOscillators = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    localStorage.setItem('autiAlly-sound-enabled', String(isSoundEnabled));
  }, [isSoundEnabled]);

  useEffect(() => {
    localStorage.setItem('autiAlly-sound-volume', String(volume));
  }, [volume]);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = createAudioContext();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  const stopAllSounds = useCallback(() => {
    activeOscillators.current.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Already stopped
      }
    });
    activeOscillators.current = [];
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (!isSoundEnabled) return;

    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'inhale': {
        // Soft rising tone with fade in
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 3);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.15 * volume, now + 0.5);
        gain.gain.linearRampToValueAtTime(0.1 * volume, now + 3);
        gain.gain.linearRampToValueAtTime(0, now + 3.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 4);
        activeOscillators.current.push(osc);
        break;
      }
      case 'exhale': {
        // Soft falling tone with fade out
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 5);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12 * volume, now + 0.3);
        gain.gain.linearRampToValueAtTime(0.08 * volume, now + 4);
        gain.gain.linearRampToValueAtTime(0, now + 5.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 6);
        activeOscillators.current.push(osc);
        break;
      }
      case 'hold': {
        // Very soft sustained tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 250;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.05 * volume, now + 0.2);
        gain.gain.linearRampToValueAtTime(0, now + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2);
        activeOscillators.current.push(osc);
        break;
      }
      case 'wave': {
        // Gentle water-like sound
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.setValueAtTime(220, now + 0.5);
        osc.frequency.setValueAtTime(160, now + 1);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.08 * volume, now + 0.1);
        gain.gain.linearRampToValueAtTime(0, now + 1.5);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.5);
        activeOscillators.current.push(osc);
        break;
      }
      case 'success': {
        // Soft two-tone chime
        [400, 500].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const startTime = now + i * 0.15;
          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.1 * volume, startTime + 0.05);
          gain.gain.linearRampToValueAtTime(0, startTime + 0.8);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.8);
          activeOscillators.current.push(osc);
        });
        break;
      }
      case 'tap': {
        // Very soft pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
        gain.gain.setValueAtTime(0.08 * volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
        activeOscillators.current.push(osc);
        break;
      }
      case 'purr': {
        // Cat-like purring sound (low frequency hum)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 25; // Purr frequency
        lfoGain.gain.value = 20;
        lfo.connect(lfoGain);
        osc.type = 'sine';
        osc.frequency.value = 80;
        lfoGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.06 * volume, now + 0.3);
        gain.gain.linearRampToValueAtTime(0.04 * volume, now + 1.5);
        gain.gain.linearRampToValueAtTime(0, now + 2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 2);
        osc.stop(now + 2);
        activeOscillators.current.push(osc, lfo);
        break;
      }
      case 'chirp': {
        // Gentle bird chirp
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.setValueAtTime(1000, now + 0.05);
        osc.frequency.setValueAtTime(900, now + 0.1);
        osc.frequency.setValueAtTime(1100, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.06 * volume, now + 0.02);
        gain.gain.linearRampToValueAtTime(0.04 * volume, now + 0.2);
        gain.gain.linearRampToValueAtTime(0, now + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
        activeOscillators.current.push(osc);
        break;
      }
      case 'gentle-chime': {
        // Very soft bell-like chime
        const frequencies = [523, 659, 784]; // C5, E5, G5 chord
        frequencies.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.04 * volume, now + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5 + i * 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.1);
          osc.stop(now + 2);
          activeOscillators.current.push(osc);
        });
        break;
      }
      case 'water-drop': {
        // Single water drop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.2);
        gain.gain.setValueAtTime(0.08 * volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
        activeOscillators.current.push(osc);
        break;
      }
      case 'wind': {
        // Soft wind sound using filtered noise
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.03 * volume, now + 0.5);
        gain.gain.linearRampToValueAtTime(0.02 * volume, now + 1.5);
        gain.gain.linearRampToValueAtTime(0, now + 2);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 2);
        break;
      }
      case 'heartbeat-slow': {
        // Slow calming heartbeat
        [0, 0.2].forEach((delay) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 60;
          const time = now + delay;
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.1 * volume, time + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(time);
          osc.stop(time + 0.4);
          activeOscillators.current.push(osc);
        });
        break;
      }
    }
  }, [isSoundEnabled, volume, getAudioContext]);

  const toggleSound = useCallback(() => {
    setIsSoundEnabled(prev => !prev);
  }, []);

  const setVolume = useCallback((newVolume: number) => {
    setVolumeState(Math.max(0, Math.min(1, newVolume)));
  }, []);

  return (
    <SoundContext.Provider value={{
      isSoundEnabled,
      volume,
      toggleSound,
      setVolume,
      playSound,
      stopAllSounds,
    }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
};
