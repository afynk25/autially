import React from 'react';
import { Play, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoRowCardProps {
  videoId: string;
  title: string;
  titleBm?: string | null;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
  category: string;
  language: 'en' | 'bm';
  onSelect: (videoId: string) => void;
  isDisabled?: boolean;
}

const categoryLabels: Record<string, { en: string; bm: string }> = {
  speech: { en: 'Bahasa', bm: 'Bahasa' },
  sensory_calm: { en: 'Deria', bm: 'Deria' },
  daily_skills: { en: 'Harian', bm: 'Harian' },
  social_stories: { en: 'Sosial', bm: 'Sosial' },
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const VideoRowCard: React.FC<VideoRowCardProps> = ({
  videoId,
  title,
  titleBm,
  thumbnailUrl,
  durationSeconds,
  category,
  language,
  onSelect,
  isDisabled = false,
}) => {
  const displayTitle = language === 'bm' && titleBm ? titleBm : title;
  const categoryLabel = categoryLabels[category]?.[language] || category;
  
  // Generate YouTube thumbnail if not provided
  const thumbnail = thumbnailUrl || `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  return (
    <div 
      className={cn(
        "flex-shrink-0 w-[160px] sm:w-[180px] group",
        "transition-all duration-200",
        !isDisabled && "cursor-pointer",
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
      {/* Thumbnail */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-100 mb-2 shadow-sm group-hover:shadow-md transition-shadow duration-200">
        <img
          src={thumbnail}
          alt=""
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Play overlay on hover */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 scale-90 group-hover:scale-100">
            <Play className="w-4 h-4 text-[hsl(var(--video-accent))] ml-0.5" fill="currentColor" />
          </div>
        </div>
        
        {/* Duration badge */}
        {durationSeconds && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-medium flex items-center gap-1">
            {formatDuration(durationSeconds)}
          </div>
        )}
        
        {/* Category label */}
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[hsl(var(--video-accent-light))]/90 text-[hsl(var(--video-accent))] text-[10px] font-semibold">
          {categoryLabel}
        </div>
      </div>
      
      {/* Title */}
      <h4 className="text-sm font-medium text-[hsl(var(--video-text-primary))] leading-tight line-clamp-2">
        {displayTitle}
      </h4>
    </div>
  );
};

export default VideoRowCard;
