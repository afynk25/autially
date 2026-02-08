import React, { useMemo } from 'react';
import VideoRowCard from './VideoRowCard';

interface Video {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  categories: string[];
  created_at?: string;
}

interface RecentlyAddedRowProps {
  videos: Video[];
  language: 'en' | 'bm';
  onSelectVideo: (videoId: string) => void;
  isDisabled?: boolean;
}

const RecentlyAddedRow: React.FC<RecentlyAddedRowProps> = ({
  videos,
  language,
  onSelectVideo,
  isDisabled = false,
}) => {
  // Get most recently added videos
  const recentlyAddedVideos = useMemo(() => {
    return [...videos]
      .filter(v => v.created_at) // Only videos with created_at
      .sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA; // Newest first
      })
      .slice(0, 8); // Limit to 8 videos
  }, [videos]);

  if (recentlyAddedVideos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      {/* Row header */}
      <div className="px-1">
        <h3 className="text-base font-semibold text-[hsl(var(--video-text-primary))]">
          {language === 'bm' ? 'Baru Ditambah' : 'Recently Added'}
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
        {recentlyAddedVideos.map((video) => (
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

export default RecentlyAddedRow;
