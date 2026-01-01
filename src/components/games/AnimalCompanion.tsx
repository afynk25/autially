import React from 'react';
import { cn } from '@/lib/utils';

export type AnimalType = 'cat' | 'turtle' | 'bird' | 'fish' | 'rabbit' | 'dog';

interface AnimalCompanionProps {
  animal: AnimalType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isBreathing?: boolean;
  isHappy?: boolean;
  onClick?: () => void;
  className?: string;
}

const animalEmojis: Record<AnimalType, string> = {
  cat: '🐱',
  turtle: '🐢',
  bird: '🐦',
  fish: '🐠',
  rabbit: '🐰',
  dog: '🐶',
};

const animalNames: Record<AnimalType, { bm: string; en: string }> = {
  cat: { bm: 'Kucing', en: 'Cat' },
  turtle: { bm: 'Penyu', en: 'Turtle' },
  bird: { bm: 'Burung', en: 'Bird' },
  fish: { bm: 'Ikan', en: 'Fish' },
  rabbit: { bm: 'Arnab', en: 'Rabbit' },
  dog: { bm: 'Anjing', en: 'Dog' },
};

const sizeClasses = {
  sm: 'w-12 h-12 text-2xl',
  md: 'w-16 h-16 text-3xl',
  lg: 'w-24 h-24 text-5xl',
  xl: 'w-32 h-32 text-6xl',
};

const AnimalCompanion: React.FC<AnimalCompanionProps> = ({
  animal,
  size = 'md',
  isBreathing = false,
  isHappy = false,
  onClick,
  className,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        "rounded-full flex items-center justify-center transition-all duration-300",
        "bg-gradient-to-br from-pastel-peach/50 via-pastel-mint/30 to-pastel-lavender/50",
        "border-4 border-white/50 shadow-soft",
        sizeClasses[size],
        isBreathing && "animate-breathe",
        isHappy && "animate-bounce-gentle",
        onClick && "hover:scale-105 cursor-pointer active:scale-95",
        !onClick && "cursor-default",
        className
      )}
      style={{
        animationDuration: isBreathing ? '4s' : undefined,
      }}
    >
      <span className={cn(
        "transition-transform duration-300",
        isHappy && "scale-110"
      )}>
        {animalEmojis[animal]}
      </span>
    </button>
  );
};

export { animalEmojis, animalNames };
export default AnimalCompanion;
