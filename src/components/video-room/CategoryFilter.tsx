import React from 'react';
import { cn } from '@/lib/utils';
import { 
  MessageCircle, 
  Waves, 
  Calendar, 
  Users 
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
  speech: {
    icon: MessageCircle,
    label: { en: 'Speech', bm: 'Pertuturan' },
    color: 'bg-pastel-mint/40 text-foreground hover:bg-pastel-mint/60',
    activeColor: 'bg-pastel-mint text-foreground ring-2 ring-primary/20 shadow-soft',
  },
  sensory_calm: {
    icon: Waves,
    label: { en: 'Sensory Calm', bm: 'Deria Tenang' },
    color: 'bg-pastel-lavender/40 text-foreground hover:bg-pastel-lavender/60',
    activeColor: 'bg-pastel-lavender text-foreground ring-2 ring-primary/20 shadow-soft',
  },
  daily_skills: {
    icon: Calendar,
    label: { en: 'Daily Skills', bm: 'Kemahiran Harian' },
    color: 'bg-pastel-sky/40 text-foreground hover:bg-pastel-sky/60',
    activeColor: 'bg-pastel-sky text-foreground ring-2 ring-primary/20 shadow-soft',
  },
  social_stories: {
    icon: Users,
    label: { en: 'Social Stories', bm: 'Cerita Sosial' },
    color: 'bg-pastel-peach/40 text-foreground hover:bg-pastel-peach/60',
    activeColor: 'bg-pastel-peach text-foreground ring-2 ring-primary/20 shadow-soft',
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
          "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-300",
          selectedCategory === null
            ? "bg-primary text-primary-foreground shadow-soft"
            : "bg-muted/60 text-muted-foreground hover:bg-muted"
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
              "flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-300",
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
