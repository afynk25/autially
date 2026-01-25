import React from 'react';
import { Play, Crown, Lock, MessageCircle, Waves, Calendar, Users, Star, GraduationCap, Shield, Heart, Music, Tv, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ChannelCardProps {
  channelId: string;
  channelName: string;
  channelNameBm?: string;
  thumbnailUrl?: string;
  icon?: string;
  videoCount: number;
  categories: string[];
  isLocked: boolean;
  isCustom?: boolean;
  language: 'en' | 'bm';
  onSelect: (channelId: string) => void;
}

// Category to icon mapping
const categoryIcons: Record<string, React.ElementType> = {
  speech: MessageCircle,
  sensory_calm: Waves,
  daily_skills: Calendar,
  social_stories: Users,
  school: GraduationCap,
  recommended: Star,
  parent_picks: Heart,
  music: Music,
  cartoon: Tv,
  custom: Sparkles,
};

// Calm pastel colors for channels - gradient pairs
const channelColors = [
  'from-pastel-mint/70 to-pastel-sky/50',
  'from-pastel-lavender/70 to-pastel-peach/50',
  'from-pastel-sky/70 to-pastel-mint/50',
  'from-pastel-peach/70 to-pastel-cream/50',
  'from-pastel-cream/70 to-pastel-lavender/50',
  'from-pastel-mint/60 to-pastel-lavender/40',
];

const getChannelColor = (index: number) => {
  return channelColors[index % channelColors.length];
};

const getChannelIcon = (categories: string[], icon?: string): React.ElementType => {
  // Check for custom icon first
  if (icon && categoryIcons[icon]) {
    return categoryIcons[icon];
  }
  // Use first category's icon
  for (const cat of categories) {
    if (categoryIcons[cat]) {
      return categoryIcons[cat];
    }
  }
  return Play;
};

const ChannelCard: React.FC<ChannelCardProps> = ({
  channelId,
  channelName,
  channelNameBm,
  thumbnailUrl,
  icon,
  videoCount,
  categories,
  isLocked,
  isCustom,
  language,
  onSelect,
}) => {
  const displayName = language === 'bm' && channelNameBm ? channelNameBm : channelName;
  const colorIndex = isCustom ? 5 : channelId.charCodeAt(0) % channelColors.length; // Custom gets special color
  const IconComponent = getChannelIcon(categories, icon);
  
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
      <div className="aspect-[4/3] flex flex-col items-center justify-center p-5">
        {/* Channel icon/thumbnail */}
        <div className="w-16 h-16 rounded-2xl bg-white/90 backdrop-blur-sm shadow-soft flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt=""
              className="w-12 h-12 rounded-xl object-cover"
              loading="lazy"
            />
          ) : (
            <IconComponent className="w-8 h-8 text-primary" />
          )}
        </div>
        
        {/* Channel name */}
        <h3 className="text-base font-bold text-foreground text-center line-clamp-2 mb-1.5 leading-tight">
          {displayName}
        </h3>
        
        {/* Video count & safety label */}
        <div className="flex flex-col items-center gap-1">
          <p className="text-xs text-muted-foreground">
            {videoCount} {language === 'bm' ? 'video' : 'videos'}
          </p>
          
          {/* Safety badge */}
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/50 backdrop-blur-sm">
            {isCustom ? (
              <>
                <Heart className="w-3 h-3 text-pink-500" />
                <span className="text-[10px] font-medium text-muted-foreground">
                  {language === 'bm' ? 'Pilihan Anda' : 'Your Picks'}
                </span>
              </>
            ) : (
              <>
                <Shield className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-medium text-muted-foreground">
                  {language === 'bm' ? 'Pendidikan • Selamat' : 'Educational • Safe'}
                </span>
              </>
            )}
          </div>
        </div>
        
        {/* Lock overlay for inaccessible channels */}
        {isLocked && (
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-2">
              <Lock className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400">
              <Crown className="w-3.5 h-3.5 text-white" />
              <span className="text-xs font-bold text-white">Expert Plus</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ChannelCard;
