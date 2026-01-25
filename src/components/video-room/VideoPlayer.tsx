import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import VideoEndMessage from './VideoEndMessage';

interface VideoPlayerProps {
  videoId: string;
  channelId?: string;
  title: string;
  suggestedActivity?: string;
  suggestedActivityBm?: string;
  language: 'en' | 'bm';
  volume: number;
  onClose: () => void;
  onTimeUpdate: (seconds: number, channelId?: string, completed?: boolean) => void;
  onVideoEnd: () => void;
  timeRemaining: number; // in seconds
  isTimeLimitReached: boolean;
  videoDuration?: number; // in seconds for completion tracking
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  channelId,
  title,
  suggestedActivity,
  suggestedActivityBm,
  language,
  volume,
  onClose,
  onTimeUpdate,
  onVideoEnd,
  timeRemaining,
  isTimeLimitReached,
  videoDuration,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentVolume, setCurrentVolume] = useState(volume);
  const [showEndMessage, setShowEndMessage] = useState(false);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const timeTrackerRef = useRef<NodeJS.Timeout | null>(null);

  const activity = language === 'bm' && suggestedActivityBm ? suggestedActivityBm : suggestedActivity;

  // Track watch time with channel info
  useEffect(() => {
    if (isPlaying && !isTimeLimitReached) {
      timeTrackerRef.current = setInterval(() => {
        setWatchedSeconds(prev => prev + 1);
        // Check if video completed (watched at least 80% if duration known)
        const isCompleted = videoDuration ? watchedSeconds >= videoDuration * 0.8 : false;
        onTimeUpdate(1, channelId, isCompleted);
      }, 1000);
    }

    return () => {
      if (timeTrackerRef.current) {
        clearInterval(timeTrackerRef.current);
      }
    };
  }, [isPlaying, isTimeLimitReached, onTimeUpdate, channelId, videoDuration, watchedSeconds]);

  // Handle time limit reached
  useEffect(() => {
    if (isTimeLimitReached) {
      setIsPlaying(false);
      setShowEndMessage(true);
    }
  }, [isTimeLimitReached]);

  const formatTimeRemaining = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = useCallback(() => {
    // Always show end message when closing manually
    setShowEndMessage(true);
  }, []);

  const handleEndMessageClose = useCallback(() => {
    setShowEndMessage(false);
    onClose();
  }, [onClose]);

  // YouTube embed URL with strict safety parameters
  // - youtube-nocookie.com: Privacy-enhanced mode (no tracking cookies)
  // - rel=0: No related videos after playback
  // - modestbranding=1: Minimal YouTube branding
  // - controls=0: Hide player controls (we use custom)
  // - disablekb=1: Disable keyboard controls
  // - fs=0: Disable fullscreen button
  // - iv_load_policy=3: Hide video annotations
  // - playsinline=1: Play inline on mobile
  // - showinfo=0: Hide video title/uploader info (deprecated but kept)
  // - origin: Set origin for added security
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0&controls=0&disablekb=1&fs=0&iv_load_policy=3&loop=0&playsinline=1&origin=${encodeURIComponent(window.location.origin)}`;

  // Show calm end message
  if (showEndMessage) {
    return (
      <VideoEndMessage
        language={language}
        suggestedActivity={activity}
        onClose={handleEndMessageClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col animate-fade-in">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg line-clamp-1 flex-1 mr-4">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={handleClose}
            aria-label={language === 'bm' ? 'Tutup' : 'Close'}
          >
            <X className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Video iframe */}
      <div className="flex-1 flex items-center justify-center">
        {isTimeLimitReached ? (
          <div className="text-center text-white p-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
              <Pause className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {language === 'bm' ? 'Masa tamat!' : 'Time\'s up!'}
            </h2>
            <p className="text-white/70">
              {language === 'bm' 
                ? 'Had masa harian anda telah dicapai.'
                : 'Your daily time limit has been reached.'}
            </p>
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen={false}
            title={title}
          />
        )}
      </div>

      {/* Footer controls */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center justify-between gap-4">
          {/* Time remaining indicator */}
          <div className={cn(
            "px-4 py-2 rounded-full text-sm font-medium",
            timeRemaining < 120 
              ? "bg-destructive/20 text-destructive-foreground" 
              : "bg-white/20 text-white"
          )}>
            {language === 'bm' ? 'Baki:' : 'Left:'} {formatTimeRemaining(timeRemaining)}
          </div>

          {/* Volume controls */}
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
            <Slider
              value={[isMuted ? 0 : currentVolume]}
              min={0}
              max={100}
              step={5}
              onValueChange={(value) => {
                setCurrentVolume(value[0]);
                setIsMuted(value[0] === 0);
              }}
              className="flex-1"
            />
          </div>

          {/* Play/Pause */}
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
