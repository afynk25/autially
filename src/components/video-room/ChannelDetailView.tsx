import React from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ChannelVideoRow from './ChannelVideoRow';

interface Video {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  categories: string[];
}

interface ChannelDetailViewProps {
  channelId: string;
  channelName: string;
  channelNameBm?: string;
  thumbnailUrl?: string;
  videos: Video[];
  language: 'en' | 'bm';
  onBack: () => void;
  onSelectVideo: (videoId: string) => void;
  isTimeLimitReached: boolean;
}

// Group videos by category for Netflix-style rows
const categoryLabels: Record<string, { en: string; bm: string }> = {
  speech: { en: 'Speech & Language', bm: 'Pertuturan & Bahasa' },
  sensory_calm: { en: 'Sensory Calm', bm: 'Deria Tenang' },
  daily_skills: { en: 'Daily Skills', bm: 'Kemahiran Harian' },
  social_stories: { en: 'Social Stories', bm: 'Cerita Sosial' },
};

const ChannelDetailView: React.FC<ChannelDetailViewProps> = ({
  channelId,
  channelName,
  channelNameBm,
  thumbnailUrl,
  videos,
  language,
  onBack,
  onSelectVideo,
  isTimeLimitReached,
}) => {
  const displayName = language === 'bm' && channelNameBm ? channelNameBm : channelName;
  
  // Group videos by category
  const videosByCategory = videos.reduce((acc, video) => {
    const category = video.categories[0] || 'general';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(video);
    return acc;
  }, {} as Record<string, Video[]>);
  
  const categoryKeys = Object.keys(videosByCategory);

  return (
    <div className="animate-fade-in">
      {/* Channel header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {language === 'bm' ? 'Kembali' : 'Back'}
        </Button>
        
        <div className="flex items-center gap-4">
          {/* Channel icon */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pastel-mint to-pastel-sky flex items-center justify-center shadow-card">
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt=""
                className="w-12 h-12 rounded-xl object-cover"
              />
            ) : (
              <Play className="w-8 h-8 text-primary" fill="currentColor" />
            )}
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-foreground">{displayName}</h2>
            <p className="text-sm text-muted-foreground">
              {videos.length} {language === 'bm' ? 'video tersedia' : 'videos available'}
            </p>
          </div>
        </div>
      </div>
      
      {/* Video rows by category (Netflix style) */}
      {categoryKeys.length === 1 ? (
        // Single category - show as simple grid
        <div className="space-y-4">
          <ChannelVideoRow
            videos={videos}
            language={language}
            onSelectVideo={onSelectVideo}
            isTimeLimitReached={isTimeLimitReached}
          />
        </div>
      ) : (
        // Multiple categories - show Netflix-style rows
        <div className="space-y-8">
          {categoryKeys.map((category) => {
            const categoryVideos = videosByCategory[category];
            const label = categoryLabels[category]?.[language] || category;
            
            return (
              <section key={category}>
                <h3 className="text-lg font-bold text-foreground mb-4 px-1">
                  {label}
                </h3>
                <ChannelVideoRow
                  videos={categoryVideos}
                  language={language}
                  onSelectVideo={onSelectVideo}
                  isTimeLimitReached={isTimeLimitReached}
                />
              </section>
            );
          })}
        </div>
      )}
      
      {/* Empty state */}
      {videos.length === 0 && (
        <Card variant="calm" className="p-8 text-center">
          <p className="text-muted-foreground">
            {language === 'bm' 
              ? 'Tiada video dalam saluran ini.'
              : 'No videos in this channel.'}
          </p>
        </Card>
      )}
    </div>
  );
};

export default ChannelDetailView;
