import React from 'react';
import { Play, MessageCircle, Waves, Calendar, Users, Smartphone, Monitor } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { VideoOrientation, VideoAspectRatio } from './VideoPlayer';

interface VideoCardProps {
  videoId: string;
  title: string;
  titleBm?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  category: string;
  language: 'en' | 'bm';
  onSelect: (videoId: string) => void;
  orientation?: VideoOrientation;
  aspectRatio?: VideoAspectRatio;
}

const categoryConfig: Record<string, { 
  color: string; 
  icon: React.ElementType;
  label: { en: string; bm: string } 
}> = {
  speech: { 
    color: 'bg-pastel-mint text-foreground', 
    icon: MessageCircle,
    label: { en: 'Speech', bm: 'Pertuturan' } 
  },
  sensory_calm: { 
    color: 'bg-pastel-lavender text-foreground', 
    icon: Waves,
    label: { en: 'Sensory Calm', bm: 'Deria Tenang' } 
  },
  daily_skills: { 
    color: 'bg-pastel-sky text-foreground', 
    icon: Calendar,
    label: { en: 'Daily Skills', bm: 'Kemahiran Harian' } 
  },
  social_stories: { 
    color: 'bg-pastel-peach text-foreground', 
    icon: Users,
    label: { en: 'Social Stories', bm: 'Cerita Sosial' } 
  },
  // Legacy categories fallback
  abc: { color: 'bg-pastel-mint text-foreground', icon: MessageCircle, label: { en: 'ABC', bm: 'ABC' } },
  emosi: { color: 'bg-pastel-peach text-foreground', icon: Users, label: { en: 'Emotions', bm: 'Emosi' } },
  rutin: { color: 'bg-pastel-sky text-foreground', icon: Calendar, label: { en: 'Routine', bm: 'Rutin' } },
  sensori: { color: 'bg-pastel-lavender text-foreground', icon: Waves, label: { en: 'Sensory', bm: 'Sensori' } },
  komunikasi: { color: 'bg-pastel-cream text-foreground', icon: MessageCircle, label: { en: 'Communication', bm: 'Komunikasi' } },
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
  orientation = 'landscape',
  aspectRatio = '16:9',
}) => {
  const displayTitle = language === 'bm' && titleBm ? titleBm : title;
  const config = categoryConfig[category] || categoryConfig.speech;
  const categoryLabel = config.label[language];
  const CategoryIcon = config.icon;
  const isPortrait = orientation === 'portrait';
  
  // Generate YouTube thumbnail if not provided
  const thumbnail = thumbnailUrl || `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

  return (
    <Card
      variant="calm"
      className="overflow-hidden cursor-pointer group focus-visible:ring-2 focus-visible:ring-primary transition-all duration-500 hover:shadow-elevated hover:-translate-y-1 border-2 border-transparent hover:border-primary/10"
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
      <div className="relative aspect-video bg-muted overflow-hidden rounded-t-2xl">
        <img
          src={thumbnail}
          alt=""
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Play button overlay - always visible for clarity */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/95 flex items-center justify-center shadow-elevated transition-transform duration-300 group-hover:scale-110">
            <Play className="w-7 h-7 text-primary ml-1" fill="currentColor" />
          </div>
        </div>
        
        {/* Duration badge */}
        {durationSeconds && (
          <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-black/50 backdrop-blur-sm text-white text-xs font-semibold flex items-center gap-1.5">
            {isPortrait ? (
              <Smartphone className="w-3 h-3" />
            ) : (
              <Monitor className="w-3 h-3" />
            )}
            {formatDuration(durationSeconds)}
          </div>
        )}
        
        {/* Category badge */}
        <div className={cn(
          "absolute top-3 left-3 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm",
          config.color
        )}>
          <CategoryIcon className="w-3.5 h-3.5" />
          {categoryLabel}
        </div>
      </div>
      
      {/* Title - minimal text, large readable font */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-foreground line-clamp-2 leading-snug">
          {displayTitle}
        </h3>
      </div>
    </Card>
  );
};

export default VideoCard;
