import React from 'react';
import { Play, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Video {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
}

interface ChannelVideoRowProps {
  videos: Video[];
  language: 'en' | 'bm';
  onSelectVideo: (videoId: string) => void;
  isTimeLimitReached: boolean;
}

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const ChannelVideoRow: React.FC<ChannelVideoRowProps> = ({
  videos,
  language,
  onSelectVideo,
  isTimeLimitReached,
}) => {
  return (
    <div className="overflow-x-auto -mx-4 px-4 pb-4 scrollbar-hide">
      <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
        {videos.map((video) => {
          const displayTitle = language === 'bm' && video.title_bm ? video.title_bm : video.title;
          const thumbnail = video.thumbnail_url || `https://img.youtube.com/vi/${video.video_id}/mqdefault.jpg`;
          
          return (
            <Card
              key={video.id}
              className={cn(
                "flex-shrink-0 w-56 overflow-hidden cursor-pointer group transition-all duration-500",
                "rounded-2xl border-0 shadow-card hover:shadow-elevated hover:-translate-y-1",
                "bg-card",
                isTimeLimitReached && "opacity-50 pointer-events-none"
              )}
              onClick={() => onSelectVideo(video.video_id)}
              role="button"
              tabIndex={isTimeLimitReached ? -1 : 0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isTimeLimitReached) {
                  e.preventDefault();
                  onSelectVideo(video.video_id);
                }
              }}
              aria-label={`${language === 'bm' ? 'Main' : 'Play'}: ${displayTitle}`}
              aria-disabled={isTimeLimitReached}
            >
              {/* Thumbnail */}
              <div className="relative aspect-video bg-muted overflow-hidden">
                <img
                  src={thumbnail}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Play overlay */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/95 flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 text-primary ml-0.5" fill="currentColor" />
                  </div>
                </div>
                
                {/* Duration badge */}
                {video.duration_seconds && (
                  <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm flex items-center gap-1">
                    <Clock className="w-3 h-3 text-white" />
                    <span className="text-xs font-semibold text-white">
                      {formatDuration(video.duration_seconds)}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Title */}
              <div className="p-3">
                <h4 className="text-sm font-semibold text-foreground line-clamp-2 leading-snug">
                  {displayTitle}
                </h4>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default ChannelVideoRow;
