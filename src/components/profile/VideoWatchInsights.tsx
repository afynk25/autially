import React from 'react';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useLanguage } from '@/contexts/LanguageContext';
import { useVideoWatchHistory } from '@/hooks/useVideoWatchHistory';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useToast } from '@/hooks/use-toast';
import { 
  Tv, 
  Clock, 
  TrendingUp, 
  MessageCircle, 
  Waves, 
  Calendar, 
  Users, 
  Star, 
  GraduationCap,
  Eye,
  EyeOff,
  Sparkles,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Channel icon mapping
const channelIconMap: Record<string, React.ElementType> = {
  speech: MessageCircle,
  sensory_calm: Waves,
  daily_skills: Calendar,
  social_stories: Users,
  school: GraduationCap,
  recommended: Star,
};

const VideoWatchInsights: React.FC = () => {
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const { toast } = useToast();
  const { 
    dailyInsight, 
    weeklyInsight, 
    trackingEnabled, 
    canTrack, 
    loading,
    toggleTracking 
  } = useVideoWatchHistory();

  const handleToggleTracking = async () => {
    try {
      await toggleTracking(!trackingEnabled);
      toast({
        title: !trackingEnabled 
          ? (language === 'bm' ? 'Penjejakan dihidupkan' : 'Tracking enabled')
          : (language === 'bm' ? 'Penjejakan dimatikan' : 'Tracking disabled'),
      });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const getChannelIcon = (iconKey: string | null): React.ElementType => {
    if (iconKey && channelIconMap[iconKey]) {
      return channelIconMap[iconKey];
    }
    return Tv;
  };

  // Not available for free tier
  if (!canTrack) {
    return (
      <Card variant="calm" className="p-5 rounded-3xl">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-pastel-lavender/50 flex items-center justify-center">
            <Tv className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground">
              {language === 'bm' ? 'Aktiviti Video Anak' : 'Child Video Activity'}
            </p>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Naik taraf untuk melihat' : 'Upgrade to view'}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {language === 'bm' 
            ? 'Ciri ini tersedia untuk pelan Expert dan Expert Plus. 🌱'
            : 'This feature is available for Expert and Expert Plus plans. 🌱'}
        </p>
      </Card>
    );
  }

  // Tracking disabled state
  if (!trackingEnabled) {
    return (
      <Card variant="calm" className="p-5 rounded-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-pastel-lavender/50 flex items-center justify-center">
              <EyeOff className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-bold text-foreground">
                {language === 'bm' ? 'Aktiviti Video Anak' : 'Child Video Activity'}
              </p>
              <p className="text-sm text-muted-foreground">
                {language === 'bm' ? 'Penjejakan dimatikan' : 'Tracking disabled'}
              </p>
            </div>
          </div>
          <Switch
            checked={trackingEnabled}
            onCheckedChange={handleToggleTracking}
            disabled={loading}
          />
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed text-center py-4">
          {language === 'bm' 
            ? 'Penjejakan aktiviti dimatikan 🌱 Anda boleh aktifkan bila-bila masa.'
            : 'Activity tracking is disabled 🌱 You can enable it anytime.'}
        </p>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="p-5 rounded-3xl">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      </Card>
    );
  }

  const childName = activeChild?.name || (language === 'bm' ? 'Anak anda' : 'Your child');

  // Generate calm summary text
  const getSummaryText = () => {
    if (dailyInsight.totalMinutesToday === 0) {
      return language === 'bm' 
        ? `${childName} belum menonton video hari ini 🌙`
        : `${childName} hasn't watched any videos today 🌙`;
    }

    const topChannel = dailyInsight.channelsWatchedToday[0];
    if (topChannel) {
      const channelName = language === 'bm' && topChannel.channel_name_bm 
        ? topChannel.channel_name_bm 
        : topChannel.channel_name;
      return language === 'bm'
        ? `${childName} banyak menonton video ${channelName} hari ini 🌱`
        : `${childName} watched mostly ${channelName} videos today 🌱`;
    }

    return language === 'bm'
      ? `${childName} menonton ${dailyInsight.totalMinutesToday} minit hari ini 🌱`
      : `${childName} watched ${dailyInsight.totalMinutesToday} minutes today 🌱`;
  };

  // Generate weekly insight text
  const getWeeklyInsightText = () => {
    if (weeklyInsight.totalMinutesThisWeek === 0) {
      return null;
    }

    if (weeklyInsight.preferredChannel) {
      const channelName = language === 'bm' && weeklyInsight.preferredChannel.channel_name_bm
        ? weeklyInsight.preferredChannel.channel_name_bm
        : weeklyInsight.preferredChannel.channel_name;
      
      return language === 'bm'
        ? `Minggu ini ${childName} lebih fokus pada ${channelName}. Anda boleh tambah masa di saluran ini jika sesuai.`
        : `This week ${childName} focused more on ${channelName}. You may add more time on this channel if appropriate.`;
    }

    return null;
  };

  return (
    <Card className="p-5 space-y-5 rounded-3xl">
      {/* Header with tracking toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-pastel-lavender flex items-center justify-center">
            <Tv className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground">
              {language === 'bm' ? 'Aktiviti Video Anak' : 'Child Video Activity'}
            </p>
            <p className="text-sm text-muted-foreground">
              {activeChild?.name || (language === 'bm' ? 'Hari ini' : 'Today')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-muted-foreground" />
          <Switch
            checked={trackingEnabled}
            onCheckedChange={handleToggleTracking}
            disabled={loading}
          />
        </div>
      </div>

      {/* Today's summary */}
      <div className="p-4 rounded-2xl bg-pastel-mint/30">
        <p className="text-sm font-medium text-foreground leading-relaxed">
          {getSummaryText()}
        </p>
      </div>

      {/* Today's stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-pastel-sky/30">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Hari ini' : 'Today'}
            </span>
          </div>
          <p className="text-2xl font-bold text-foreground">
            {dailyInsight.totalMinutesToday}
            <span className="text-sm font-normal text-muted-foreground ml-1">
              {language === 'bm' ? 'min' : 'min'}
            </span>
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-pastel-peach/30">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Minggu ini' : 'This week'}
            </span>
          </div>
          <p className="text-2xl font-bold text-foreground">
            {weeklyInsight.totalMinutesThisWeek}
            <span className="text-sm font-normal text-muted-foreground ml-1">
              {language === 'bm' ? 'min' : 'min'}
            </span>
          </p>
        </div>
      </div>

      {/* Channels watched today */}
      {dailyInsight.channelsWatchedToday.length > 0 && (
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-3">
            {language === 'bm' ? 'Saluran hari ini' : 'Channels today'}
          </p>
          <div className="flex flex-wrap gap-2">
            {dailyInsight.channelsWatchedToday.map((channel) => {
              const Icon = getChannelIcon(channel.icon);
              return (
                <div
                  key={channel.channel_id}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50"
                  )}
                >
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    {language === 'bm' && channel.channel_name_bm 
                      ? channel.channel_name_bm 
                      : channel.channel_name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {Math.floor(channel.total_seconds / 60)}m
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly insight */}
      {getWeeklyInsightText() && (
        <div className="p-4 rounded-2xl bg-pastel-lavender/30 border border-pastel-lavender/50">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-foreground leading-relaxed">
              {getWeeklyInsightText()}
            </p>
          </div>
        </div>
      )}

      {/* Privacy note */}
      <p className="text-xs text-muted-foreground text-center">
        🔒 {language === 'bm' 
          ? 'Sejarah disimpan 30 hari sahaja. Data anda selamat.'
          : 'History kept for 30 days only. Your data is safe.'}
      </p>
    </Card>
  );
};

export default VideoWatchInsights;
