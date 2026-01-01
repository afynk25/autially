import React from 'react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

interface MoodSelectorProps {
  value: number | null;
  onChange: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

const moodData = [
  { value: 5, emoji: '😊', labelKey: 'logs.excellent', color: 'bg-green-100 border-green-300 text-green-700' },
  { value: 4, emoji: '🙂', labelKey: 'logs.good', color: 'bg-teal-100 border-teal-300 text-teal-700' },
  { value: 3, emoji: '😐', labelKey: 'logs.okay', color: 'bg-yellow-100 border-yellow-300 text-yellow-700' },
  { value: 2, emoji: '😔', labelKey: 'logs.difficult', color: 'bg-orange-100 border-orange-300 text-orange-700' },
  { value: 1, emoji: '😢', labelKey: 'logs.veryDifficult', color: 'bg-red-100 border-red-300 text-red-700' },
];

const sizeClasses = {
  sm: { button: 'w-10 h-10 text-lg', label: 'text-[9px]' },
  md: { button: 'w-14 h-14 text-2xl', label: 'text-[10px]' },
  lg: { button: 'w-16 h-16 text-3xl', label: 'text-xs' },
};

const MoodSelector: React.FC<MoodSelectorProps> = ({ value, onChange, size = 'md' }) => {
  const { t } = useLanguage();
  const sizes = sizeClasses[size];

  return (
    <div className="flex items-center justify-center gap-2">
      {moodData.map((mood) => (
        <button
          key={mood.value}
          onClick={() => onChange(mood.value)}
          className={cn(
            "flex flex-col items-center gap-1 rounded-xl border-2 transition-all duration-300",
            "hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary/30",
            sizes.button,
            value === mood.value
              ? `${mood.color} shadow-soft scale-110`
              : "bg-card border-border hover:border-primary/50"
          )}
        >
          <span className="leading-none">{mood.emoji}</span>
        </button>
      ))}
    </div>
  );
};

export default MoodSelector;
