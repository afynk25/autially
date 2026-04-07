import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, Volume2, VolumeX, Pause, Play, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import VideoEndMessage from './VideoEndMessage';

export type VideoOrientation = 'portrait' | 'landscape';
export type VideoAspectRatio = '9:16' | '16:9';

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
  timeRemaining: number;
  isTimeLimitReached: boolean;
  videoDuration?: number;
  orientation?: VideoOrientation;
  aspectRatio?: VideoAspectRatio;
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
  orientation = 'landscape',
  aspectRatio = '16:9',
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentVolume, setCurrentVolume] = useState(volume);
  const [showEndMessage, setShowEndMessage] = useState(false);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showOrientationHint, setShowOrientationHint] = useState(true);
  const timeTrackerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activity = language === 'bm' && suggestedActivityBm ? suggestedActivityBm : suggestedActivity;
  const isPortrait = orientation === 'portrait';
  const isLandscape = orientation === 'landscape';

  // Lock orientation to landscape when in fullscreen for landscape videos
  const lockToLandscape = useCallback(async () => {
    try {
      if ('orientation' in screen && 'lock' in (screen.orientation as any)) {
        await (screen.orientation as any).lock('landscape');
      }
    } catch (err) {
      // Orientation lock not supported or denied - fail silently
      console.log('Orientation lock not supported');
    }
  }, []);

  // Unlock orientation
  const unlockOrientation = useCallback(() => {
    try {
      if ('orientation' in screen && 'unlock' in (screen.orientation as any)) {
        (screen.orientation as any).unlock();
      }
    } catch (err) {
      console.log('Orientation unlock failed');
    }
  }, []);

  // Add/remove fullscreen class on body to hide app UI
  useEffect(() => {
    if (isFullscreen) {
      document.body.classList.add('video-fullscreen-active');
    } else {
      document.body.classList.remove('video-fullscreen-active');
    }
    return () => {
      document.body.classList.remove('video-fullscreen-active');
    };
  }, [isFullscreen]);

  // Auto-enter fullscreen for both portrait and landscape videos
  useEffect(() => {
    if (containerRef.current) {
      enterFullscreen();
    }
  }, []);

  // Hide orientation hint after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowOrientationHint(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  // Track watch time with channel info
  useEffect(() => {
    if (isPlaying && !isTimeLimitReached) {
      timeTrackerRef.current = setInterval(() => {
        setWatchedSeconds(prev => prev + 1);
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

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = async () => {
      const inFullscreen = !!document.fullscreenElement || !!(document as any).webkitFullscreenElement;
      setIsFullscreen(inFullscreen);
      
      if (inFullscreen && isLandscape) {
        // Lock to landscape when entering fullscreen for landscape videos
        await lockToLandscape();
      } else if (!inFullscreen) {
        // Unlock orientation when exiting fullscreen
        unlockOrientation();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      // Cleanup: ensure orientation is unlocked
      unlockOrientation();
    };
  }, [isLandscape, lockToLandscape, unlockOrientation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      unlockOrientation();
      document.body.classList.remove('video-fullscreen-active');
    };
  }, [unlockOrientation]);

  const formatTimeRemaining = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const enterFullscreen = async () => {
    try {
      if (containerRef.current) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen();
        }
        setIsFullscreen(true);
        
        // Lock orientation for landscape videos
        if (isLandscape) {
          await lockToLandscape();
        }
      }
    } catch (err) {
      console.log('Fullscreen not supported or denied');
    }
  };

  const exitFullscreen = async () => {
    try {
      // Unlock orientation first
      unlockOrientation();
      
      if (document.fullscreenElement || (document as any).webkitFullscreenElement) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        }
      }
      setIsFullscreen(false);
    } catch (err) {
      console.log('Exit fullscreen failed');
    }
  };

  const toggleFullscreen = () => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  };

  const handleClose = useCallback(async () => {
    // Exit fullscreen and unlock orientation before closing
    unlockOrientation();
    if (document.fullscreenElement || (document as any).webkitFullscreenElement) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        }
      } catch (err) {
        // Continue even if fullscreen exit fails
      }
    }
    setShowEndMessage(true);
  }, [unlockOrientation]);

  const handleEndMessageClose = useCallback(() => {
    setShowEndMessage(false);
    onClose();
  }, [onClose]);

  // YouTube embed URL with strict safety parameters
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0&controls=0&disablekb=1&fs=0&iv_load_policy=3&loop=0&playsinline=1&origin=${encodeURIComponent(window.location.origin)}`;

  // Calculate video container styles based on orientation
  const getVideoContainerStyles = (): string => {
    if (isPortrait) {
      // Portrait: Full height, centered width with 9:16 aspect ratio
      return 'h-full w-auto aspect-[9/16] max-w-full';
    } else {
      // Landscape: Letterboxed with 16:9 aspect ratio
      return 'w-full h-auto aspect-video max-h-full';
    }
  };

  // Orientation hint text
  const getOrientationHint = () => {
    if (isPortrait) {
      return language === 'bm' 
        ? 'Tonton penuh untuk pengalaman terbaik' 
        : 'Watch fullscreen for best experience';
    } else {
      return language === 'bm' 
        ? 'Putar telefon untuk skrin penuh' 
        : 'Rotate phone for fullscreen';
    }
  };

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
    <div 
      ref={containerRef}
      className={cn(
        "fixed inset-0 z-50 bg-black flex flex-col animate-fade-in",
        isPortrait && "items-center justify-center"
      )}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/80 to-transparent safe-area-top">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg line-clamp-1 flex-1 mr-4">
            {title}
          </h2>
          <div className="flex items-center gap-2">
            {/* Fullscreen toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={toggleFullscreen}
              aria-label={isFullscreen 
                ? (language === 'bm' ? 'Keluar skrin penuh' : 'Exit fullscreen')
                : (language === 'bm' ? 'Skrin penuh' : 'Fullscreen')
              }
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </Button>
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
      </div>

      {/* Orientation hint overlay */}
      {showOrientationHint && (
        <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none animate-fade-in">
          <div className="bg-black/70 backdrop-blur-sm px-6 py-3 rounded-full flex items-center gap-3">
            <RotateCcw className={cn(
              "w-5 h-5 text-white",
              !isPortrait && "animate-spin"
            )} style={{ animationDuration: '3s' }} />
            <span className="text-white text-sm font-medium">
              {getOrientationHint()}
            </span>
          </div>
        </div>
      )}

      {/* Video iframe container */}
      <div className={cn(
        "flex-1 flex items-center justify-center",
        isPortrait ? "w-full h-full p-0" : "w-full h-full p-4"
      )}>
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
          <div className={cn(
            "relative bg-black",
            getVideoContainerStyles()
          )}>
            <iframe
              ref={iframeRef}
              src={embedUrl}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen={false}
              title={title}
            />
          </div>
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
