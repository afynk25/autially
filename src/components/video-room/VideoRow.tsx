import React, { useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import VideoRowCard from './VideoRowCard';
import { cn } from '@/lib/utils';

interface Video {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  categories: string[];
}

interface VideoRowProps {
  title: string;
  videos: Video[];
  language: 'en' | 'bm';
  onSelectVideo: (videoId: string) => void;
  isDisabled?: boolean;
  showViewAll?: boolean;
  onViewAll?: () => void;
}

const VideoRow: React.FC<VideoRowProps> = ({
  title,
  videos,
  language,
  onSelectVideo,
  isDisabled = false,
  showViewAll = false,
  onViewAll,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (videos.length === 0) return null;

  return (
    <section className="space-y-3">
      {/* Row header */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-base font-semibold text-[hsl(var(--video-text-primary))]">
          {title}
        </h3>
        {showViewAll && onViewAll && (
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-sm font-medium text-[hsl(var(--video-accent))] hover:text-[hsl(var(--video-accent))]/80 transition-colors"
          >
            {language === 'bm' ? 'Lihat semua' : 'View all'}
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Horizontal scroll container */}
      <div 
        ref={scrollRef}
        className={cn(
          "flex gap-3 overflow-x-auto pb-2 -mx-4 px-4",
          "scrollbar-hide scroll-smooth",
          "snap-x snap-mandatory"
        )}
        style={{ 
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {videos.slice(0, 8).map((video) => (
          <div key={video.id} className="snap-start">
            <VideoRowCard
              videoId={video.video_id}
              title={video.title}
              titleBm={video.title_bm}
              thumbnailUrl={video.thumbnail_url}
              durationSeconds={video.duration_seconds}
              category={video.categories[0] || 'speech'}
              language={language}
              onSelect={onSelectVideo}
              isDisabled={isDisabled}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default VideoRow;
