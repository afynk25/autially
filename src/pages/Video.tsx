import React, { useState, useCallback } from 'react';
import { Settings, Lock, Crown, Sparkles, Clock, Tv } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import RequireChildGuard from '@/components/RequireChildGuard';
import ChannelCard from '@/components/video-room/ChannelCard';
import ChannelDetailView from '@/components/video-room/ChannelDetailView';
import VideoPlayer from '@/components/video-room/VideoPlayer';
import TimeLimitBanner from '@/components/video-room/TimeLimitBanner';
import VideoEmptyState from '@/components/video-room/VideoEmptyStates';
import { useVideoChannels } from '@/hooks/useVideoChannels';
import { useVideoRoom } from '@/hooks/useVideoRoom';
import { cn } from '@/lib/utils';

const Video: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const {
    channels,
    getVideosForChannel,
    loading: channelsLoading,
    hasVideoRoomAccess,
    isExpertPlus,
  } = useVideoChannels();
  const {
    settings,
    timeUsedMinutes,
    timeRemainingSeconds,
    isTimeLimitReached,
    logWatchTime,
    allVideos,
  } = useVideoRoom();

  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState(0);

  // Find selected video and channel
  const selectedVideo = allVideos.find(v => v.video_id === selectedVideoId);
  const selectedChannel = channels.find(c => c.channel_id === selectedChannelId);
  const channelVideos = selectedChannelId ? getVideosForChannel(selectedChannelId) : [];

  // Handle channel selection
  const handleSelectChannel = useCallback((channelId: string) => {
    setSelectedChannelId(channelId);
  }, []);

  // Handle going back to channel grid
  const handleBackToChannels = useCallback(() => {
    setSelectedChannelId(null);
  }, []);

  // Handle video selection
  const handleSelectVideo = useCallback((videoId: string) => {
    if (isTimeLimitReached) return;
    setSelectedVideoId(videoId);
    setWatchedSeconds(0);
  }, [isTimeLimitReached]);

  // Handle time update from player with channel and completion tracking
  const handleTimeUpdate = useCallback((seconds: number, channelId?: string, completed?: boolean) => {
    setWatchedSeconds(prev => prev + seconds);
  }, []);

  // Handle video close
  const handleCloseVideo = useCallback(() => {
    if (selectedVideoId && watchedSeconds > 0) {
      // Pass channelId for tracking
      const video = allVideos.find(v => v.video_id === selectedVideoId);
      const channelId = selectedChannel?.channel_id || video?.categories?.[0];
      const isCompleted = video?.duration_seconds 
        ? watchedSeconds >= video.duration_seconds * 0.8 
        : false;
      logWatchTime(selectedVideoId, watchedSeconds, channelId, isCompleted);
    }
    setSelectedVideoId(null);
    setWatchedSeconds(0);
  }, [selectedVideoId, watchedSeconds, logWatchTime, allVideos, selectedChannel]);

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
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Video' : 'Video'}
            </h1>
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
                ? 'Tab Video adalah ruang pembelajaran selamat untuk anak anda. Naik taraf ke Mimi Expert untuk akses.'
                : 'The Video tab is a safe learning space for your child. Upgrade to Mimi Expert for access.'}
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

  // If Video tab is disabled by parent
  if (!settings.is_enabled) {
    return (
      <RequireChildGuard>
        <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
          <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
            <h1 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Video' : 'Video'}
            </h1>
          </header>

          <div className="flex flex-col items-center justify-center p-8 mt-12">
            <div className="w-24 h-24 rounded-3xl bg-muted flex items-center justify-center mb-6">
              <Lock className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3 text-center">
              {language === 'bm' ? 'Video Dimatikan' : 'Video Disabled'}
            </h2>
            <p className="text-muted-foreground text-center max-w-sm leading-relaxed">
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
      <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
        {/* Video player overlay */}
        {selectedVideo && (
          <VideoPlayer
            videoId={selectedVideo.video_id}
            channelId={selectedChannel?.channel_id}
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
        <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-foreground">
                  {language === 'bm' ? 'Video' : 'Video'}
                </h1>
                {isExpertPlus && (
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-premium-gold to-premium-gold/80 text-white text-xs font-bold">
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

          {/* Content area */}
          {selectedChannelId && selectedChannel ? (
            // Channel detail view with video list
            <ChannelDetailView
              channelId={selectedChannel.channel_id}
              channelName={selectedChannel.channel_name}
              channelNameBm={selectedChannel.channel_name_bm}
              thumbnailUrl={selectedChannel.channel_thumbnail_url || undefined}
              videos={channelVideos}
              language={language}
              onBack={handleBackToChannels}
              onSelectVideo={handleSelectVideo}
              isTimeLimitReached={isTimeLimitReached}
            />
          ) : (
            // Channel grid (Netflix-style home)
            <>
              {channelsLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map(i => (
                    <Card key={i} className="aspect-[4/3] animate-pulse bg-muted rounded-3xl" />
                  ))}
                </div>
              ) : channels.length === 0 ? (
                <VideoEmptyState type="no_channels_enabled" language={language} />
              ) : isTimeLimitReached ? (
                <VideoEmptyState type="time_limit_reached" language={language} />
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {channels.map((channel) => (
                    <ChannelCard
                      key={channel.id}
                      channelId={channel.channel_id}
                      channelName={channel.channel_name}
                      channelNameBm={channel.channel_name_bm}
                      thumbnailUrl={channel.channel_thumbnail_url || undefined}
                      icon={channel.icon}
                      videoCount={channel.videoCount}
                      categories={channel.categories}
                      isLocked={channel.isLocked}
                      isCustom={(channel as { isCustom?: boolean }).isCustom}
                      language={language}
                      onSelect={handleSelectChannel}
                    />
                  ))}
                </div>
              )}

              {/* Footer message */}
              <Card variant="calm" className="p-5 border-0 mt-8">
                <p className="text-center text-sm text-muted-foreground leading-relaxed">
                  🌟 {language === 'bm' 
                    ? 'Semua saluran dipilih khas oleh pasukan AutiAlly untuk pembelajaran anak anda.'
                    : 'All channels are carefully curated by the AutiAlly team for your child\'s learning.'}
                </p>
              </Card>
            </>
          )}
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default Video;
