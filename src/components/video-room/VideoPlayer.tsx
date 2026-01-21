import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, Volume2, VolumeX, Pause, Play, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  videoId: string;
  title: string;
  suggestedActivity?: string;
  suggestedActivityBm?: string;
  language: 'en' | 'bm';
  volume: number;
  onClose: () => void;
  onTimeUpdate: (seconds: number) => void;
  onVideoEnd: () => void;
  timeRemaining: number; // in seconds
  isTimeLimitReached: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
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
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentVolume, setCurrentVolume] = useState(volume);
  const [showActivity, setShowActivity] = useState(false);
  const timeTrackerRef = useRef<NodeJS.Timeout | null>(null);

  const activity = language === 'bm' && suggestedActivityBm ? suggestedActivityBm : suggestedActivity;

  // Track watch time
  useEffect(() => {
    if (isPlaying && !isTimeLimitReached) {
      timeTrackerRef.current = setInterval(() => {
        onTimeUpdate(1);
      }, 1000);
    }

    return () => {
      if (timeTrackerRef.current) {
        clearInterval(timeTrackerRef.current);
      }
    };
  }, [isPlaying, isTimeLimitReached, onTimeUpdate]);

  // Handle time limit reached
  useEffect(() => {
    if (isTimeLimitReached) {
      setIsPlaying(false);
      if (activity) {
        setShowActivity(true);
      }
    }
  }, [isTimeLimitReached, activity]);

  const formatTimeRemaining = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = useCallback(() => {
    if (activity && !showActivity) {
      setShowActivity(true);
    } else {
      onClose();
    }
  }, [activity, showActivity, onClose]);

  // YouTube embed URL with privacy-enhanced mode and restricted controls
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0&controls=0&disablekb=1&fs=0&iv_load_policy=3&loop=0&playsinline=1`;

  if (showActivity && activity) {
    return (
      <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
        <Card variant="mimi" className="max-w-md w-full p-6 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <Lightbulb className="w-8 h-8 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-foreground">
              {language === 'bm' ? 'Masa untuk aktiviti!' : 'Time for an activity!'}
            </h2>
            <p className="text-muted-foreground">
              {language === 'bm' 
                ? 'Cuba aktiviti ini bersama anak anda:'
                : 'Try this activity with your child:'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-pastel-mint/30 border border-pastel-mint">
            <p className="text-foreground font-medium">{activity}</p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              {language === 'bm' ? 'Kemudian' : 'Maybe Later'}
            </Button>
            <Button
              variant="mimi"
              className="flex-1"
              onClick={onClose}
            >
              {language === 'bm' ? 'Faham!' : 'Got it!'}
            </Button>
          </div>
        </Card>
      </div>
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
