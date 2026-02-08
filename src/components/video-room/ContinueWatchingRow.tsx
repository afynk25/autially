import React, { useMemo } from 'react';
import { useVideoWatchHistory } from '@/hooks/useVideoWatchHistory';
import { Progress } from '@/components/ui/progress';
import VideoRowCard from './VideoRowCard';

interface Video {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  categories: string[];
}

interface ContinueWatchingRowProps {
  videos: Video[];
  language: 'en' | 'bm';
  onSelectVideo: (videoId: string) => void;
  isDisabled?: boolean;
}

const ContinueWatchingRow: React.FC<ContinueWatchingRowProps> = ({
  videos,
  language,
  onSelectVideo,
  isDisabled = false,
}) => {
  const { sessions } = useVideoWatchHistory();

  // Get partially watched videos (watched but not completed)
  const continueWatchingVideos = useMemo(() => {
    const partialSessions = sessions.filter(
      s => !s.completed && s.watch_duration_seconds > 0
    );

    // Map sessions to videos and include progress
    return partialSessions
      .map(session => {
        const video = videos.find(v => v.video_id === session.video_id);
        if (!video) return null;

        const progressPercent = video.duration_seconds
          ? Math.min((session.watch_duration_seconds / video.duration_seconds) * 100, 100)
          : 0;

        return {
          ...video,
          progressPercent,
          watchedSeconds: session.watch_duration_seconds,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null)
      .slice(0, 8); // Limit to 8 videos
  }, [sessions, videos]);

  if (continueWatchingVideos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      {/* Row header */}
      <div className="px-1">
        <h3 className="text-base font-semibold text-[hsl(var(--video-text-primary))]">
          {language === 'bm' ? 'Sambung Menonton' : 'Continue Watching'}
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
        {continueWatchingVideos.map((video) => (
          <div key={video.id} className="snap-start flex flex-col flex-shrink-0 w-[160px] sm:w-[180px]">
            {/* Video card */}
            <div onClick={() => !isDisabled && onSelectVideo(video.video_id)}>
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

            {/* Progress bar */}
            <div className="mt-2 space-y-1">
              <Progress
                value={video.progressPercent}
                className="h-1 bg-[hsl(var(--video-accent-light))]"
              />
              <p className="text-xs text-[hsl(var(--video-text-secondary))]">
                {language === 'bm'
                  ? `${Math.round(video.progressPercent)}% ditonton`
                  : `${Math.round(video.progressPercent)}% watched`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ContinueWatchingRow;
