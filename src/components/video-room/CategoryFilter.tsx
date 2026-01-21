import React from 'react';
import { cn } from '@/lib/utils';
import { 
  BookOpen, 
  Heart, 
  Calendar, 
  Sparkles, 
  MessageCircle 
} from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string | null;
  allowedCategories: string[];
  language: 'en' | 'bm';
  onSelect: (category: string | null) => void;
}

const categoryConfig: Record<string, {
  icon: React.ElementType;
  label: { en: string; bm: string };
  color: string;
  activeColor: string;
}> = {
  abc: {
    icon: BookOpen,
    label: { en: 'ABC', bm: 'ABC' },
    color: 'bg-pastel-mint/50 text-sage-dark hover:bg-pastel-mint',
    activeColor: 'bg-pastel-mint text-sage-dark ring-2 ring-sage-dark/30',
  },
  emosi: {
    icon: Heart,
    label: { en: 'Emotions', bm: 'Emosi' },
    color: 'bg-pastel-peach/50 text-sage-dark hover:bg-pastel-peach',
    activeColor: 'bg-pastel-peach text-sage-dark ring-2 ring-sage-dark/30',
  },
  rutin: {
    icon: Calendar,
    label: { en: 'Routine', bm: 'Rutin' },
    color: 'bg-pastel-sky/50 text-sage-dark hover:bg-pastel-sky',
    activeColor: 'bg-pastel-sky text-sage-dark ring-2 ring-sage-dark/30',
  },
  sensori: {
    icon: Sparkles,
    label: { en: 'Sensory', bm: 'Sensori' },
    color: 'bg-pastel-lavender/50 text-sage-dark hover:bg-pastel-lavender',
    activeColor: 'bg-pastel-lavender text-sage-dark ring-2 ring-sage-dark/30',
  },
  komunikasi: {
    icon: MessageCircle,
    label: { en: 'Communication', bm: 'Komunikasi' },
    color: 'bg-pastel-cream/80 text-sage-dark hover:bg-pastel-cream',
    activeColor: 'bg-pastel-cream text-sage-dark ring-2 ring-sage-dark/30',
  },
};

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  allowedCategories,
  language,
  onSelect,
}) => {
  return (
    <div className="flex flex-wrap gap-2">
      {/* All button */}
      <button
        onClick={() => onSelect(null)}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
          selectedCategory === null
            ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
            : "bg-muted text-muted-foreground hover:bg-muted/80"
        )}
      >
        {language === 'bm' ? 'Semua' : 'All'}
      </button>

      {/* Category buttons */}
      {allowedCategories.map((category) => {
        const config = categoryConfig[category];
        if (!config) return null;

        const Icon = config.icon;
        const isActive = selectedCategory === category;

        return (
          <button
            key={category}
            onClick={() => onSelect(category)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
              isActive ? config.activeColor : config.color
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{config.label[language]}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
