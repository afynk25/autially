import React, { useState, useCallback, useMemo } from 'react';
import { Settings, Lock, Crown, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import RequireChildGuard from '@/components/RequireChildGuard';
import VideoPlayer from '@/components/video-room/VideoPlayer';
import HeroVideoCard from '@/components/video-room/HeroVideoCard';
import VideoRow from '@/components/video-room/VideoRow';
import ContinueWatchingRow from '@/components/video-room/ContinueWatchingRow';
import RecentlyAddedRow from '@/components/video-room/RecentlyAddedRow';
import TrendingRow from '@/components/video-room/TrendingRow';
import TimeLimitPill from '@/components/video-room/TimeLimitPill';
import VideoEmptyState from '@/components/video-room/VideoEmptyStates';
import { useVideoChannels } from '@/hooks/useVideoChannels';
import { useVideoRoom } from '@/hooks/useVideoRoom';

// Category definitions with display names
const categoryConfig: Record<string, { en: string; bm: string }> = {
  speech: { en: 'Speech & Language', bm: 'Pertuturan & Bahasa' },
  sensory_calm: { en: 'Sensory & Calm', bm: 'Deria & Tenang' },
  daily_skills: { en: 'Daily Skills', bm: 'Kemahiran Harian' },
  social_stories: { en: 'Social & Emotions', bm: 'Sosial & Emosi' },
};

const Video: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const {
    videos,
    loading: channelsLoading,
    hasVideoRoomAccess,
    isExpertPlus,
  } = useVideoChannels();
  const {
    settings,
    timeRemainingSeconds,
    isTimeLimitReached,
    logWatchTime,
    allVideos,
  } = useVideoRoom();

  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState(0);

  // Find selected video
  const selectedVideo = allVideos.find(v => v.video_id === selectedVideoId);
  
  // Time remaining in minutes
  const timeRemainingMinutes = Math.ceil(timeRemainingSeconds / 60);

  // Group videos by category for Netflix-style rows
  const videosByCategory = useMemo(() => {
    const grouped: Record<string, typeof videos> = {};
    
    videos.forEach(video => {
      const category = video.categories[0] || 'speech';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(video);
    });
    
    return grouped;
  }, [videos]);

  // Get hero video - first video from the list (could be enhanced with recommendations)
  const heroVideo = useMemo(() => {
    return videos[0] || null;
  }, [videos]);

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

  // Handle video close
  const handleCloseVideo = useCallback(() => {
    if (selectedVideoId && watchedSeconds > 0) {
      const video = allVideos.find(v => v.video_id === selectedVideoId);
      const channelId = video?.categories?.[0];
      const isCompleted = video?.duration_seconds 
        ? watchedSeconds >= video.duration_seconds * 0.8 
        : false;
      logWatchTime(selectedVideoId, watchedSeconds, channelId, isCompleted);
    }
    setSelectedVideoId(null);
    setWatchedSeconds(0);
  }, [selectedVideoId, watchedSeconds, logWatchTime, allVideos]);

  // Handle video end
  const handleVideoEnd = useCallback(() => {
    handleCloseVideo();
  }, [handleCloseVideo]);

  // If user doesn't have access (not Expert tier)
  if (!hasVideoRoomAccess) {
    return (
      <RequireChildGuard>
        <div className="min-h-screen bg-[hsl(var(--video-bg))] pb-24">
          <header className="sticky top-0 z-10 bg-[hsl(var(--video-bg))]/95 backdrop-blur-sm border-b border-border/20 px-4 py-4">
            <h1 className="text-xl font-bold text-[hsl(var(--video-text-primary))]">
              Video
            </h1>
          </header>

          <div className="flex flex-col items-center justify-center p-8 mt-12">
            <div className="w-20 h-20 rounded-2xl bg-[hsl(var(--video-accent-light))] flex items-center justify-center mb-6">
              <Crown className="w-10 h-10 text-[hsl(var(--video-accent))]" />
            </div>
            <h2 className="text-xl font-bold text-[hsl(var(--video-text-primary))] mb-3 text-center">
              {language === 'bm' ? 'Ciri Mimi Expert' : 'Mimi Expert Feature'}
            </h2>
            <p className="text-[hsl(var(--video-text-secondary))] text-center max-w-sm mb-6 leading-relaxed text-sm">
              {language === 'bm' 
                ? 'Tab Video adalah ruang pembelajaran selamat untuk anak anda. Naik taraf ke Mimi Expert untuk akses.'
                : 'The Video tab is a safe learning space for your child. Upgrade to Mimi Expert for access.'}
            </p>
            <Button 
              onClick={() => navigate('/subscription')}
              className="bg-[hsl(var(--video-accent))] hover:bg-[hsl(var(--video-accent))]/90 text-white rounded-xl px-6"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {language === 'bm' ? 'Naik Taraf' : 'Upgrade Now'}
            </Button>
          </div>
        </div>
      </RequireChildGuard>
    );
  }

  // If Video tab is disabled by parent
  if (!settings.is_enabled) {
    return (
      <RequireChildGuard>
        <div className="min-h-screen bg-[hsl(var(--video-bg))] pb-24">
          <header className="sticky top-0 z-10 bg-[hsl(var(--video-bg))]/95 backdrop-blur-sm border-b border-border/20 px-4 py-4">
            <h1 className="text-xl font-bold text-[hsl(var(--video-text-primary))]">
              Video
            </h1>
          </header>

          <div className="flex flex-col items-center justify-center p-8 mt-12">
            <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-6">
              <Lock className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold text-[hsl(var(--video-text-primary))] mb-3 text-center">
              {language === 'bm' ? 'Video Dimatikan' : 'Video Disabled'}
            </h2>
            <p className="text-[hsl(var(--video-text-secondary))] text-center max-w-sm leading-relaxed text-sm">
              {language === 'bm' 
                ? 'Ibu/Ayah telah mematikan Tab Video buat sementara waktu. 💕'
                : 'Your parent has disabled the Video tab for now. 💕'}
            </p>
          </div>
        </div>
      </RequireChildGuard>
    );
  }

  return (
    <RequireChildGuard>
      <div className="min-h-screen bg-[hsl(var(--video-bg))] pb-24">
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
            videoDuration={selectedVideo.duration_seconds || undefined}
          />
        )}

        {/* Header */}
        <header className="sticky top-0 z-10 bg-[hsl(var(--video-bg))]/95 backdrop-blur-sm border-b border-border/20 px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Time limit pill */}
              <TimeLimitPill
                timeRemainingMinutes={timeRemainingMinutes}
                language={language}
              />
              {isExpertPlus && (
                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-premium-gold to-premium-gold/80 text-white text-[10px] font-bold">
                  Plus
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/video-room/settings')}
              aria-label={language === 'bm' ? 'Tetapan' : 'Settings'}
              className="rounded-xl h-9 w-9"
            >
              <Settings className="w-4 h-4 text-[hsl(var(--video-text-secondary))]" />
            </Button>
          </div>
        </header>

        <main className="px-4 py-5 space-y-8">
          {/* Personalized greeting section */}
          {activeChild && (
            <section className="space-y-1">
              <h1 className="text-xl font-bold text-[hsl(var(--video-text-primary))]">
                {language === 'bm' 
                  ? `Untuk ${activeChild.name} hari ini`
                  : `For ${activeChild.name} today`
                }
              </h1>
              <p className="text-sm text-[hsl(var(--video-text-secondary))]">
                {language === 'bm'
                  ? `Cadangan berdasarkan umur dan keperluan ${activeChild.name}`
                  : `Suggestions based on ${activeChild.name}'s age and needs`
                }
              </p>
            </section>
          )}

          {/* Content area */}
          {channelsLoading ? (
            // Loading skeleton
            <div className="space-y-6">
              <div className="aspect-[16/9] sm:aspect-[2.4/1] rounded-2xl bg-muted animate-pulse" />
              <div className="space-y-3">
                <div className="h-5 w-40 bg-muted rounded animate-pulse" />
                <div className="flex gap-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-[160px] space-y-2">
                      <div className="aspect-video rounded-xl bg-muted animate-pulse" />
                      <div className="h-4 w-full bg-muted rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : videos.length === 0 ? (
            <VideoEmptyState type="no_channels_enabled" language={language} />
          ) : isTimeLimitReached ? (
            <VideoEmptyState type="time_limit_reached" language={language} />
          ) : (
            <>
               {/* Hero Video Card */}
               {heroVideo && (
                 <section>
                   <HeroVideoCard
                     videoId={heroVideo.video_id}
                     title={heroVideo.title}
                     titleBm={heroVideo.title_bm}
                     thumbnailUrl={heroVideo.thumbnail_url}
                     durationSeconds={heroVideo.duration_seconds}
                     category={heroVideo.categories[0] || 'speech'}
                     language={language}
                     onSelect={handleSelectVideo}
                     isDisabled={isTimeLimitReached}
                   />
                 </section>
               )}

               {/* Continue Watching Row */}
               <ContinueWatchingRow
                 videos={videos}
                 language={language}
                 onSelectVideo={handleSelectVideo}
                 isDisabled={isTimeLimitReached}
               />

               {/* Recently Added Row */}
               <RecentlyAddedRow
                 videos={videos}
                 language={language}
                 onSelectVideo={handleSelectVideo}
                 isDisabled={isTimeLimitReached}
               />

               {/* Trending Row */}
               <TrendingRow
                 videos={videos}
                 language={language}
                 onSelectVideo={handleSelectVideo}
                 isDisabled={isTimeLimitReached}
               />

               {/* Category Rows */}
              {Object.entries(videosByCategory).map(([category, categoryVideos]) => {
                // Skip if only hero video in category
                const videosToShow = categoryVideos.filter(v => v.video_id !== heroVideo?.video_id);
                if (videosToShow.length === 0) return null;

                const categoryLabel = categoryConfig[category]?.[language] || category;

                return (
                  <VideoRow
                    key={category}
                    title={categoryLabel}
                    videos={videosToShow}
                    language={language}
                    onSelectVideo={handleSelectVideo}
                    isDisabled={isTimeLimitReached}
                  />
                );
              })}

              {/* Footer message - minimal */}
              <div className="pt-4 pb-2">
                <p className="text-center text-xs text-[hsl(var(--video-text-secondary))]">
                  {language === 'bm' 
                    ? 'Semua video dipilih khas oleh pasukan Autially'
                    : 'All videos curated by the Autially team'}
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default Video;
