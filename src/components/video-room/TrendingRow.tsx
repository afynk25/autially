import React, { useMemo } from 'react';
import { TrendingUp, Flame } from 'lucide-react';
import VideoRowCard from './VideoRowCard';
import { useTrendingVideos } from '@/hooks/useTrendingVideos';

interface Video {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  categories: string[];
}

interface TrendingRowProps {
  videos: Video[];
  language: 'en' | 'bm';
  onSelectVideo: (videoId: string) => void;
  isDisabled?: boolean;
}

const TrendingRow: React.FC<TrendingRowProps> = ({
  videos,
  language,
  onSelectVideo,
  isDisabled = false,
}) => {
  const { trendingStats, loading } = useTrendingVideos();

  // Map trending stats to video data
  const trendingVideos = useMemo(() => {
    if (trendingStats.length === 0) return [];

    return trendingStats
      .map(stat => {
        const video = videos.find(v => v.video_id === stat.video_id);
        if (!video) return null;

        return {
          ...video,
          totalCompletions: stat.total_completions,
          totalWatches: stat.total_watches,
          popularityScore: stat.popularity_score,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null)
      .slice(0, 8);
  }, [trendingStats, videos]);

  // Don't show row if loading or no trending videos
  if (loading || trendingVideos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      {/* Row header */}
      <div className="flex items-center gap-2 px-1">
        <Flame className="w-4 h-4 text-destructive" />
        <h3 className="text-base font-semibold text-[hsl(var(--video-text-primary))]">
          {language === 'bm' ? 'Trending' : 'Trending'}
        </h3>
      </div>

      {/* Horizontal scroll container */}
      <div
        className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {trendingVideos.map((video, index) => (
          <div key={video.id} className="snap-start relative">
            {/* Trending rank badge */}
            {index < 3 && (
              <div className="absolute -top-1 -left-1 z-10 w-6 h-6 rounded-full bg-destructive text-destructive-foreground text-xs font-bold flex items-center justify-center shadow-md">
                {index + 1}
              </div>
            )}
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

export default TrendingRow;
