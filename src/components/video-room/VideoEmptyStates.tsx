import React from 'react';
import { Moon, Heart, Tv, Clock, Leaf, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface VideoEmptyStateProps {
  type: 'no_channels_enabled' | 'time_limit_reached' | 'no_videos' | 'video_unavailable';
  language: 'en' | 'bm';
  className?: string;
}

const emptyStateContent = {
  no_channels_enabled: {
    icon: Heart,
    iconBg: 'bg-gradient-to-br from-pastel-lavender to-pastel-peach',
    title: {
      en: 'Videos Coming Soon!',
      bm: 'Video Akan Datang!',
    },
    message: {
      en: "Your parent hasn't enabled videos yet. Ask them nicely! 😊",
      bm: 'Ibu/Ayah belum aktifkan video lagi. Minta dengan baik ya! 😊',
    },
  },
  time_limit_reached: {
    icon: Moon,
    iconBg: 'bg-gradient-to-br from-pastel-sky to-pastel-lavender',
    title: {
      en: "Time's Up for Today!",
      bm: 'Masa Video Tamat!',
    },
    message: {
      en: "You've watched enough videos. Time for a break! 🌙",
      bm: 'Kamu sudah tonton cukup video. Masa untuk rehat! 🌙',
    },
  },
  no_videos: {
    icon: Tv,
    iconBg: 'bg-gradient-to-br from-pastel-mint to-pastel-sky',
    title: {
      en: 'No Videos Yet',
      bm: 'Tiada Video Lagi',
    },
    message: {
      en: 'This channel is waiting for videos. Check back soon!',
      bm: 'Saluran ini menunggu video. Semak semula nanti!',
    },
  },
  video_unavailable: {
    icon: Leaf,
    iconBg: 'bg-gradient-to-br from-pastel-mint to-pastel-cream',
    title: {
      en: 'This Video is Unavailable',
      bm: 'Video Ini Tidak Tersedia',
    },
    message: {
      en: "This video isn't available right now. Let's try another one! 🌱",
      bm: 'Video ini tidak tersedia sekarang. Mari cuba yang lain! 🌱',
    },
  },
};

const VideoEmptyState: React.FC<VideoEmptyStateProps> = ({ type, language, className }) => {
  const content = emptyStateContent[type];
  const Icon = content.icon;

  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4", className)}>
      <div className={cn(
        "w-24 h-24 rounded-3xl flex items-center justify-center mb-6 shadow-soft",
        content.iconBg
      )}>
        <Icon className="w-12 h-12 text-white" />
      </div>
      
      <h2 className="text-xl font-bold text-foreground mb-3 text-center">
        {content.title[language]}
      </h2>
      
      <p className="text-muted-foreground text-center max-w-xs leading-relaxed">
        {content.message[language]}
      </p>

      {/* Gentle suggestion for time limit */}
      {type === 'time_limit_reached' && (
        <Card variant="calm" className="mt-8 p-4 max-w-xs border-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pastel-mint flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Cuba main permainan tenang atau regangkan badan.'
                : 'Try playing a calm game or stretching.'}
            </p>
          </div>
        </Card>
      )}

      {/* Parent tip for no channels */}
      {type === 'no_channels_enabled' && (
        <Card variant="calm" className="mt-8 p-4 max-w-xs border-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pastel-peach flex items-center justify-center flex-shrink-0">
              <Heart className="w-5 h-5 text-destructive" />
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Ibu/Ayah boleh aktifkan video di tetapan.'
                : 'Parents can enable videos in settings.'}
            </p>
          </div>
        </Card>
      )}

      {/* Gentle message for unavailable video */}
      {type === 'video_unavailable' && (
        <Card variant="calm" className="mt-8 p-4 max-w-xs border-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pastel-mint flex items-center justify-center flex-shrink-0">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Pilih video lain dari saluran ini.'
                : 'Choose another video from this channel.'}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default VideoEmptyState;
