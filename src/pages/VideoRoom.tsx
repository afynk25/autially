import React, { useState, useCallback } from 'react';
import { ArrowLeft, Tv, Lock, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import RequireChildGuard from '@/components/RequireChildGuard';
import VideoCard from '@/components/video-room/VideoCard';
import VideoPlayer from '@/components/video-room/VideoPlayer';
import TimeLimitBanner from '@/components/video-room/TimeLimitBanner';
import CategoryFilter from '@/components/video-room/CategoryFilter';
import { useVideoRoom } from '@/hooks/useVideoRoom';

const VideoRoom: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const {
    videos,
    settings,
    timeUsedMinutes,
    timeRemainingSeconds,
    isTimeLimitReached,
    loading,
    logWatchTime,
  } = useVideoRoom();

  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState(0);

  // Find selected video details
  const selectedVideo = videos.find(v => v.video_id === selectedVideoId);

  // Filter videos by selected category
  const displayedVideos = selectedCategory
    ? videos.filter(v => v.categories.includes(selectedCategory))
    : videos;

  // Handle video selection
  const handleSelectVideo = useCallback((videoId: string) => {
    if (isTimeLimitReached) return;
    setSelectedVideoId(videoId);
    setWatchedSeconds(0);
  }, [isTimeLimitReached]);

  // Handle time update from player
  const handleTimeUpdate = useCallback((seconds: number) => {
    setWatchedSeconds(prev => prev + seconds);
  }, []);

  // Handle video close - log accumulated watch time
  const handleCloseVideo = useCallback(() => {
    if (selectedVideoId && watchedSeconds > 0) {
      logWatchTime(selectedVideoId, watchedSeconds);
    }
    setSelectedVideoId(null);
    setWatchedSeconds(0);
  }, [selectedVideoId, watchedSeconds, logWatchTime]);

  // Handle video end
  const handleVideoEnd = useCallback(() => {
    handleCloseVideo();
  }, [handleCloseVideo]);

  // If Video Room is disabled by parent
  if (!settings.is_enabled) {
    return (
      <RequireChildGuard>
        <div className="min-h-screen bg-background pb-24">
          <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/50 px-4 py-3">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-bold">
                {language === 'bm' ? 'Bilik Video' : 'Video Room'}
              </h1>
            </div>
          </header>

          <div className="flex flex-col items-center justify-center p-8 mt-16">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {language === 'bm' ? 'Bilik Video Dimatikan' : 'Video Room Disabled'}
            </h2>
            <p className="text-muted-foreground text-center max-w-sm">
              {language === 'bm' 
                ? 'Ibu/Ayah telah mematikan Bilik Video. Minta mereka untuk menghidupkannya di tetapan.'
                : 'Your parent has disabled the Video Room. Ask them to enable it in settings.'}
            </p>
          </div>
        </div>
      </RequireChildGuard>
    );
  }

  return (
    <RequireChildGuard>
      <div className="min-h-screen bg-background pb-24">
        {/* Video player overlay */}
        {selectedVideo && (
          <VideoPlayer
            videoId={selectedVideo.video_id}
            title={language === 'bm' && selectedVideo.title_bm ? selectedVideo.title_bm : selectedVideo.title}
            suggestedActivity={selectedVideo.suggested_activity || undefined}
            suggestedActivityBm={selectedVideo.suggested_activity_bm || undefined}
            language={language}
            volume={settings.volume_default}
            onClose={handleCloseVideo}
            onTimeUpdate={handleTimeUpdate}
            onVideoEnd={handleVideoEnd}
            timeRemaining={timeRemainingSeconds - watchedSeconds}
            isTimeLimitReached={timeRemainingSeconds - watchedSeconds <= 0}
          />
        )}

        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/50 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">
                  {language === 'bm' ? 'Bilik Video' : 'Video Room'}
                </h1>
                {activeChild && (
                  <p className="text-sm text-muted-foreground">
                    {language === 'bm' ? `Untuk ${activeChild.name}` : `For ${activeChild.name}`}
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/video-room/settings')}
              aria-label={language === 'bm' ? 'Tetapan' : 'Settings'}
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <main className="p-4 space-y-6">
          {/* Time limit banner */}
          <TimeLimitBanner
            timeUsedMinutes={timeUsedMinutes}
            timeLimitMinutes={settings.daily_time_limit_minutes}
            language={language}
          />

          {/* Category filter */}
          <CategoryFilter
            selectedCategory={selectedCategory}
            allowedCategories={settings.allowed_categories}
            language={language}
            onSelect={setSelectedCategory}
          />

          {/* Videos grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <Card key={i} className="aspect-video animate-pulse bg-muted" />
              ))}
            </div>
          ) : displayedVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Tv className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-center">
                {language === 'bm' 
                  ? 'Tiada video dalam kategori ini.'
                  : 'No videos in this category.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {displayedVideos.map(video => (
                <VideoCard
                  key={video.id}
                  videoId={video.video_id}
                  title={video.title}
                  titleBm={video.title_bm || undefined}
                  thumbnailUrl={video.thumbnail_url || undefined}
                  durationSeconds={video.duration_seconds || undefined}
                  category={video.categories[0] || 'abc'}
                  language={language}
                  onSelect={handleSelectVideo}
                />
              ))}
            </div>
          )}

          {/* Footer message */}
          <p className="text-center text-sm text-muted-foreground pt-4">
            {language === 'bm' 
              ? '🌟 Semua video dipilih khas untuk pembelajaran anak anda.'
              : '🌟 All videos are carefully curated for your child\'s learning.'}
          </p>
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default VideoRoom;
