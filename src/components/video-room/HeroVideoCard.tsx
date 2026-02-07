import React from 'react';
import { Play, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeroVideoCardProps {
  videoId: string;
  title: string;
  titleBm?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
  category: string;
  language: 'en' | 'bm';
  onSelect: (videoId: string) => void;
  watchProgress?: number; // 0-100 percentage
  isDisabled?: boolean;
}

const categoryLabels: Record<string, { en: string; bm: string }> = {
  speech: { en: 'Speech & Language', bm: 'Pertuturan & Bahasa' },
  sensory_calm: { en: 'Sensory & Calm', bm: 'Deria & Tenang' },
  daily_skills: { en: 'Daily Skills', bm: 'Kemahiran Harian' },
  social_stories: { en: 'Social & Emotions', bm: 'Sosial & Emosi' },
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const HeroVideoCard: React.FC<HeroVideoCardProps> = ({
  videoId,
  title,
  titleBm,
  thumbnailUrl,
  durationSeconds,
  category,
  language,
  onSelect,
  watchProgress = 0,
  isDisabled = false,
}) => {
  const displayTitle = language === 'bm' && titleBm ? titleBm : title;
  const categoryLabel = categoryLabels[category]?.[language] || category;
  
  // Generate YouTube thumbnail if not provided
  const thumbnail = thumbnailUrl || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

  return (
    <div 
      className={cn(
        "relative w-full rounded-2xl overflow-hidden bg-neutral-100 shadow-sm",
        "transition-all duration-300",
        !isDisabled && "cursor-pointer hover:shadow-md",
        isDisabled && "opacity-60"
      )}
      onClick={() => !isDisabled && onSelect(videoId)}
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onKeyDown={(e) => {
        if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect(videoId);
        }
      }}
      aria-label={`${language === 'bm' ? 'Main video' : 'Play video'}: ${displayTitle}`}
      aria-disabled={isDisabled}
    >
      {/* Thumbnail - horizontal hero style */}
      <div className="relative aspect-[16/9] sm:aspect-[2.4/1]">
        <img
          src={thumbnail}
          alt=""
          className="w-full h-full object-cover"
          loading="eager"
        />
        
        {/* Gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        {/* Duration badge */}
        {durationSeconds && (
          <div className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            {formatDuration(durationSeconds)}
          </div>
        )}
        
        {/* Content overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
          {/* Category pill */}
          <span className="inline-block px-3 py-1 rounded-full bg-[hsl(var(--video-accent-light))] text-[hsl(var(--video-accent))] text-xs font-semibold mb-3">
            {categoryLabel}
          </span>
          
          {/* Title */}
          <h3 className="text-white font-bold text-lg sm:text-xl leading-tight line-clamp-2 mb-4 max-w-md">
            {displayTitle}
          </h3>
          
          {/* Play button */}
          <Button 
            variant="default"
            size="lg"
            className="bg-[hsl(var(--video-accent))] hover:bg-[hsl(var(--video-accent))]/90 text-white rounded-xl px-6 h-12 font-semibold shadow-md"
            onClick={(e) => {
              e.stopPropagation();
              if (!isDisabled) onSelect(videoId);
            }}
            disabled={isDisabled}
          >
            <Play className="w-5 h-5 mr-2" fill="currentColor" />
            {watchProgress > 0 
              ? (language === 'bm' ? 'Sambung' : 'Continue')
              : (language === 'bm' ? 'Tonton' : 'Watch')
            }
          </Button>
        </div>
        
        {/* Watch progress bar */}
        {watchProgress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div 
              className="h-full bg-[hsl(var(--video-accent))] transition-all duration-300"
              style={{ width: `${watchProgress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroVideoCard;
