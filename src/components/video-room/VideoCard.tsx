import React from 'react';
import { Play } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface VideoCardProps {
  videoId: string;
  title: string;
  titleBm?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  category: string;
  language: 'en' | 'bm';
  onSelect: (videoId: string) => void;
}

const categoryColors: Record<string, string> = {
  abc: 'bg-pastel-mint text-sage-dark',
  emosi: 'bg-pastel-peach text-sage-dark',
  rutin: 'bg-pastel-sky text-sage-dark',
  sensori: 'bg-pastel-lavender text-sage-dark',
  komunikasi: 'bg-pastel-cream text-sage-dark',
};

const categoryLabels: Record<string, { en: string; bm: string }> = {
  abc: { en: 'ABC', bm: 'ABC' },
  emosi: { en: 'Emotions', bm: 'Emosi' },
  rutin: { en: 'Routine', bm: 'Rutin' },
  sensori: { en: 'Sensory', bm: 'Sensori' },
  komunikasi: { en: 'Communication', bm: 'Komunikasi' },
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const VideoCard: React.FC<VideoCardProps> = ({
  videoId,
  title,
  titleBm,
  thumbnailUrl,
  durationSeconds,
  category,
  language,
  onSelect,
}) => {
  const displayTitle = language === 'bm' && titleBm ? titleBm : title;
  const categoryLabel = categoryLabels[category]?.[language] || category;
  const categoryColor = categoryColors[category] || 'bg-muted text-muted-foreground';
  
  // Generate YouTube thumbnail if not provided
  const thumbnail = thumbnailUrl || `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  return (
    <Card
      variant="interactive"
      className="overflow-hidden cursor-pointer group focus-visible:ring-2 focus-visible:ring-primary transition-all duration-300"
      onClick={() => onSelect(videoId)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(videoId);
        }
      }}
      aria-label={`${language === 'bm' ? 'Main video' : 'Play video'}: ${displayTitle}`}
    >
      {/* Thumbnail with gentle overlay */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        <img
          src={thumbnail}
          alt={displayTitle}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Play button overlay */}
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
            <Play className="w-8 h-8 text-primary ml-1" fill="currentColor" />
          </div>
        </div>
        
        {/* Duration badge */}
        {durationSeconds && (
          <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/60 text-white text-xs font-medium">
            {formatDuration(durationSeconds)}
          </div>
        )}
        
        {/* Category badge */}
        <div className={cn(
          "absolute top-2 left-2 px-3 py-1 rounded-full text-xs font-semibold",
          categoryColor
        )}>
          {categoryLabel}
        </div>
      </div>
      
      {/* Title */}
      <div className="p-4">
        <h3 className="text-base font-semibold text-foreground line-clamp-2 leading-snug">
          {displayTitle}
        </h3>
      </div>
    </Card>
  );
};

export default VideoCard;
