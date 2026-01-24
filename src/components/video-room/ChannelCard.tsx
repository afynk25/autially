import React from 'react';
import { Play, Crown, Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ChannelCardProps {
  channelId: string;
  channelName: string;
  channelNameBm?: string;
  thumbnailUrl?: string;
  videoCount: number;
  categories: string[];
  isLocked: boolean;
  language: 'en' | 'bm';
  onSelect: (channelId: string) => void;
}

// Calm pastel colors for channels
const channelColors = [
  'from-pastel-mint/60 to-pastel-sky/40',
  'from-pastel-lavender/60 to-pastel-peach/40',
  'from-pastel-sky/60 to-pastel-mint/40',
  'from-pastel-peach/60 to-pastel-cream/40',
  'from-pastel-cream/60 to-pastel-lavender/40',
];

const getChannelColor = (index: number) => {
  return channelColors[index % channelColors.length];
};

const ChannelCard: React.FC<ChannelCardProps> = ({
  channelId,
  channelName,
  channelNameBm,
  thumbnailUrl,
  videoCount,
  categories,
  isLocked,
  language,
  onSelect,
}) => {
  const displayName = language === 'bm' && channelNameBm ? channelNameBm : channelName;
  const colorIndex = channelId.charCodeAt(0) % channelColors.length;
  
  return (
    <Card
      className={cn(
        "relative overflow-hidden cursor-pointer group transition-all duration-500",
        "rounded-3xl border-0 shadow-card hover:shadow-elevated hover:-translate-y-1",
        "bg-gradient-to-br",
        getChannelColor(colorIndex),
        isLocked && "opacity-75"
      )}
      onClick={() => !isLocked && onSelect(channelId)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !isLocked) {
          e.preventDefault();
          onSelect(channelId);
        }
      }}
      aria-label={`${language === 'bm' ? 'Lihat saluran' : 'View channel'}: ${displayName}`}
      aria-disabled={isLocked}
    >
      <div className="aspect-[4/3] flex flex-col items-center justify-center p-6">
        {/* Channel icon/thumbnail */}
        <div className="w-20 h-20 rounded-2xl bg-white/80 backdrop-blur-sm shadow-soft flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-105">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt=""
              className="w-16 h-16 rounded-xl object-cover"
              loading="lazy"
            />
          ) : (
            <Play className="w-10 h-10 text-primary" fill="currentColor" />
          )}
        </div>
        
        {/* Channel name */}
        <h3 className="text-lg font-bold text-foreground text-center line-clamp-2 mb-2">
          {displayName}
        </h3>
        
        {/* Video count */}
        <p className="text-sm text-muted-foreground">
          {videoCount} {language === 'bm' ? 'video' : 'videos'}
        </p>
        
        {/* Lock overlay for inaccessible channels */}
        {isLocked && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3">
              <Lock className="w-7 h-7 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400">
              <Crown className="w-4 h-4 text-white" />
              <span className="text-xs font-bold text-white">Expert Plus</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ChannelCard;
