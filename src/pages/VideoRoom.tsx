import React, { useState, useCallback } from 'react';
import { ArrowLeft, Tv, Lock, Settings, Sparkles, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useFirestoreProfile, ChildProfile } from '@/hooks/useFirestoreProfile';
import RequireChildGuard from '@/components/RequireChildGuard';
import VideoCard from '@/components/video-room/VideoCard';
import VideoPlayer from '@/components/video-room/VideoPlayer';
import TimeLimitBanner from '@/components/video-room/TimeLimitBanner';
import CategoryFilter from '@/components/video-room/CategoryFilter';
import VideoLaunchFlow from '@/components/video-room/VideoLaunchFlow';
import { useVideoRoom } from '@/hooks/useVideoRoom';

const VideoRoom: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const { profile } = useFirestoreProfile();
  const {
    videos,
    settings,
    timeUsedMinutes,
    timeRemainingSeconds,
    isTimeLimitReached,
    loading,
    hasVideoRoomAccess,
    isExpertPlus,
    subscriptionTier,
    logWatchTime,
  } = useVideoRoom();

  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [pendingVideoId, setPendingVideoId] = useState<string | null>(null);
  const [showLaunchFlow, setShowLaunchFlow] = useState(false);
  const [watchingAsGeneral, setWatchingAsGeneral] = useState(false);

  // Find selected video details
  const selectedVideo = videos.find(v => v.video_id === selectedVideoId);

  // Filter videos by selected category
  const displayedVideos = selectedCategory
    ? videos.filter(v => v.categories.includes(selectedCategory))
    : videos;

  // Check if user is on free tier
  const isFreeUser = subscriptionTier === 'free';

  // Handle video selection - now triggers launch flow
  const handleSelectVideo = useCallback((videoId: string) => {
    if (isTimeLimitReached) return;
    setPendingVideoId(videoId);
    setShowLaunchFlow(true);
  }, [isTimeLimitReached]);

  // Handle launch flow completion
  const handleLaunchFlowComplete = useCallback((selectedChild: ChildProfile | null, isGeneral: boolean) => {
    setShowLaunchFlow(false);
    setWatchingAsGeneral(isGeneral);
    
    if (pendingVideoId) {
      setSelectedVideoId(pendingVideoId);
      setWatchedSeconds(0);
      setPendingVideoId(null);
    }
  }, [pendingVideoId]);

  // Handle launch flow cancel
  const handleLaunchFlowCancel = useCallback(() => {
    setShowLaunchFlow(false);
    setPendingVideoId(null);
  }, []);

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
    setWatchingAsGeneral(false);
  }, [selectedVideoId, watchedSeconds, logWatchTime]);

  // Handle video end
  const handleVideoEnd = useCallback(() => {
    handleCloseVideo();
  }, [handleCloseVideo]);

  // If user doesn't have access (not Expert tier)
  if (!hasVideoRoomAccess) {
    return (
      <RequireChildGuard>
        <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
          <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-bold text-foreground">
                {language === 'bm' ? 'Bilik Video' : 'Video Room'}
              </h1>
            </div>
          </header>

          <div className="flex flex-col items-center justify-center p-8 mt-12">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-pastel-lavender to-pastel-sky flex items-center justify-center mb-6 shadow-soft">
              <Crown className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3 text-center">
              {language === 'bm' ? 'Ciri Mimi Expert' : 'Mimi Expert Feature'}
            </h2>
            <p className="text-muted-foreground text-center max-w-sm mb-6 leading-relaxed">
              {language === 'bm' 
                ? 'Bilik Video adalah ruang pembelajaran selamat untuk anak anda. Naik taraf ke Mimi Expert untuk akses.'
                : 'Video Room is a safe learning space for your child. Upgrade to Mimi Expert for access.'}
            </p>
            <Button 
              variant="mimi" 
              size="lg"
              onClick={() => navigate('/subscription')}
              className="rounded-2xl px-8"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              {language === 'bm' ? 'Naik Taraf' : 'Upgrade Now'}
            </Button>
          </div>
        </div>
      </RequireChildGuard>
    );
  }

  // If Video Room is disabled by parent
  if (!settings.is_enabled) {
    return (
      <RequireChildGuard>
        <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
          <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl font-bold text-foreground">
                {language === 'bm' ? 'Bilik Video' : 'Video Room'}
              </h1>
            </div>
          </header>

          <div className="flex flex-col items-center justify-center p-8 mt-12">
            <div className="w-24 h-24 rounded-3xl bg-muted flex items-center justify-center mb-6">
              <Lock className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3 text-center">
              {language === 'bm' ? 'Bilik Video Dimatikan' : 'Video Room Disabled'}
            </h2>
            <p className="text-muted-foreground text-center max-w-sm leading-relaxed">
              {language === 'bm' 
                ? 'Ibu/Ayah telah mematikan Bilik Video buat sementara waktu. 💕'
                : 'Your parent has disabled the Video Room for now. 💕'}
            </p>
          </div>
        </div>
      </RequireChildGuard>
    );
  }

  return (
    <RequireChildGuard>
      <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
        {/* Video Launch Flow */}
        <VideoLaunchFlow
          isOpen={showLaunchFlow}
          childProfile={profile.child?.name ? profile.child : null}
          language={language}
          isFreeUser={isFreeUser}
          onComplete={handleLaunchFlowComplete}
          onCancel={handleLaunchFlowCancel}
        />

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
        <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-foreground">
                    {language === 'bm' ? 'Bilik Video' : 'Video Room'}
                  </h1>
                  {isExpertPlus && (
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold">
                      Plus
                    </span>
                  )}
                </div>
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
              className="rounded-xl"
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
          <div className="overflow-x-auto -mx-4 px-4 pb-2">
            <CategoryFilter
              selectedCategory={selectedCategory}
              allowedCategories={settings.allowed_categories}
              language={language}
              onSelect={setSelectedCategory}
            />
          </div>

          {/* Videos grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-5">
              {[1, 2, 3].map(i => (
                <Card key={i} className="aspect-video animate-pulse bg-muted rounded-3xl" />
              ))}
            </div>
          ) : displayedVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-20 h-20 rounded-3xl bg-pastel-lavender/50 flex items-center justify-center mb-5">
                <Tv className="w-10 h-10 text-muted-foreground" />
              </div>
              <p className="text-lg text-muted-foreground text-center">
                {language === 'bm' 
                  ? 'Tiada video dalam kategori ini.'
                  : 'No videos in this category.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5">
              {displayedVideos.map(video => (
                <VideoCard
                  key={video.id}
                  videoId={video.video_id}
                  title={video.title}
                  titleBm={video.title_bm || undefined}
                  thumbnailUrl={video.thumbnail_url || undefined}
                  durationSeconds={video.duration_seconds || undefined}
                  category={video.categories[0] || 'speech'}
                  language={language}
                  onSelect={handleSelectVideo}
                />
              ))}
            </div>
          )}

          {/* Footer message */}
          <Card variant="calm" className="p-5 border-0">
            <p className="text-center text-sm text-muted-foreground leading-relaxed">
              🌟 {language === 'bm' 
                ? 'Semua video dipilih khas oleh pasukan AutiAlly untuk pembelajaran anak anda.'
                : 'All videos are carefully curated by the AutiAlly team for your child\'s learning.'}
            </p>
          </Card>
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default VideoRoom;
