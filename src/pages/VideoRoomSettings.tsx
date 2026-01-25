import React from 'react';
import { ArrowLeft, Clock, Volume2, Tv, Sparkles, MessageCircle, Waves, Calendar, Users, Star, GraduationCap, Play, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useVideoRoom } from '@/hooks/useVideoRoom';
import { useVideoChannels } from '@/hooks/useVideoChannels';
import { useParentChannelSettings } from '@/hooks/useParentChannelSettings';
import { useVideoWatchHistory } from '@/hooks/useVideoWatchHistory';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import RequireChildGuard from '@/components/RequireChildGuard';
import CustomVideoManager from '@/components/video-room/CustomVideoManager';

const timeLimitOptions = [10, 15, 20, 30, 45, 60];

const categoryConfig: Record<string, { 
  label: { en: string; bm: string }; 
  color: string;
  icon: React.ElementType;
}> = {
  speech: { 
    label: { en: 'Speech & Language', bm: 'Pertuturan & Bahasa' }, 
    color: 'bg-pastel-mint',
    icon: MessageCircle,
  },
  sensory_calm: { 
    label: { en: 'Sensory Calm', bm: 'Deria Tenang' }, 
    color: 'bg-pastel-lavender',
    icon: Waves,
  },
  daily_skills: { 
    label: { en: 'Daily Skills', bm: 'Kemahiran Harian' }, 
    color: 'bg-pastel-sky',
    icon: Calendar,
  },
  social_stories: { 
    label: { en: 'Social Stories', bm: 'Cerita Sosial' }, 
    color: 'bg-pastel-peach',
    icon: Users,
  },
};

// Icons for channels
const channelIconMap: Record<string, React.ElementType> = {
  speech: MessageCircle,
  sensory_calm: Waves,
  daily_skills: Calendar,
  social_stories: Users,
  school: GraduationCap,
  recommended: Star,
};

const VideoRoomSettings: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const { settings, updateSettings, loading, hasVideoRoomAccess } = useVideoRoom();
  const { allChannels } = useVideoChannels();
  const { isChannelEnabled, toggleChannel, loading: channelSettingsLoading } = useParentChannelSettings();
  const { trackingEnabled, toggleTracking, canTrack, loading: trackingLoading } = useVideoWatchHistory();
  const { toast } = useToast();

  // Redirect if no access
  if (!hasVideoRoomAccess) {
    navigate('/subscription');
    return null;
  }

  const handleToggleEnabled = async () => {
    try {
      await updateSettings({ is_enabled: !settings.is_enabled });
      toast({
        title: settings.is_enabled 
          ? (language === 'bm' ? 'Tab Video dimatikan' : 'Video Tab disabled')
          : (language === 'bm' ? 'Tab Video dihidupkan' : 'Video Tab enabled'),
      });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal menyimpan tetapan' : 'Failed to save settings',
        variant: 'destructive',
      });
    }
  };

  const handleTimeLimitChange = async (minutes: number) => {
    try {
      await updateSettings({ daily_time_limit_minutes: minutes });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const handleCategoryToggle = async (category: string) => {
    const current = settings.allowed_categories;
    const isEnabled = current.includes(category);
    
    // Don't allow disabling all categories
    if (isEnabled && current.length === 1) {
      toast({
        title: language === 'bm' ? 'Sekurang-kurangnya satu kategori diperlukan' : 'At least one category required',
        variant: 'destructive',
      });
      return;
    }

    const newCategories = isEnabled
      ? current.filter(c => c !== category)
      : [...current, category];

    try {
      await updateSettings({ allowed_categories: newCategories });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const handleVolumeChange = async (value: number[]) => {
    try {
      await updateSettings({ volume_default: value[0] });
    } catch {
      // Silent fail for volume
    }
  };

  const handleChannelToggle = async (channelId: string) => {
    try {
      const allChannelIds = allChannels.map(c => c.channel_id);
      await toggleChannel(channelId, allChannelIds);
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal menyimpan tetapan saluran' : 'Failed to save channel settings',
        variant: 'destructive',
      });
    }
  };

  const getChannelIcon = (channel: { categories: string[]; icon?: string }): React.ElementType => {
    if (channel.icon && channelIconMap[channel.icon]) {
      return channelIconMap[channel.icon];
    }
    for (const cat of channel.categories) {
      if (channelIconMap[cat]) {
        return channelIconMap[cat];
      }
    }
    return Play;
  };

  return (
    <RequireChildGuard>
      <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                {language === 'bm' ? 'Tetapan Video' : 'Video Settings'}
              </h1>
              {activeChild && (
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' ? `Untuk ${activeChild.name}` : `For ${activeChild.name}`}
                </p>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 space-y-5">
          {/* Enable/Disable toggle */}
          <Card variant="interactive" className="p-5 rounded-3xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-pastel-mint flex items-center justify-center">
                  <Tv className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-foreground text-lg">
                    {language === 'bm' ? 'Tab Video' : 'Video Tab'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {settings.is_enabled 
                      ? (language === 'bm' ? 'Aktif - anak boleh akses' : 'Active - child can access')
                      : (language === 'bm' ? 'Dimatikan' : 'Disabled')}
                  </p>
                </div>
              </div>
              <Switch
                checked={settings.is_enabled}
                onCheckedChange={handleToggleEnabled}
                disabled={loading}
              />
            </div>
          </Card>

          {/* Time limit */}
          <Card className="p-5 space-y-5 rounded-3xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-pastel-sky/50 flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground">
                  {language === 'bm' ? 'Had Masa Harian' : 'Daily Time Limit'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {settings.daily_time_limit_minutes} {language === 'bm' ? 'minit sehari' : 'minutes per day'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {timeLimitOptions.map(mins => (
                <button
                  key={mins}
                  onClick={() => handleTimeLimitChange(mins)}
                  className={cn(
                    "px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-300",
                    settings.daily_time_limit_minutes === mins
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "bg-muted/60 text-muted-foreground hover:bg-muted"
                  )}
                  disabled={loading}
                >
                  {mins} {language === 'bm' ? 'min' : 'min'}
                </button>
              ))}
            </div>
          </Card>

          {/* Allowed categories */}
          <Card className="p-5 space-y-5 rounded-3xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-pastel-lavender/50 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground">
                  {language === 'bm' ? 'Kategori Dibenarkan' : 'Allowed Categories'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' 
                    ? 'Pilih jenis video yang boleh ditonton'
                    : 'Choose which video types can be watched'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {Object.entries(categoryConfig).map(([key, config]) => {
                const isEnabled = settings.allowed_categories.includes(key);
                const Icon = config.icon;
                return (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl transition-all duration-300",
                      isEnabled ? config.color : "bg-muted/50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-foreground" />
                      <span className="font-semibold text-foreground">
                        {config.label[language]}
                      </span>
                    </div>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={() => handleCategoryToggle(key)}
                      disabled={loading}
                    />
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Channel toggles */}
          {allChannels.length > 0 && (
            <Card className="p-5 space-y-5 rounded-3xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-pastel-mint/50 flex items-center justify-center">
                  <Tv className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-foreground">
                    {language === 'bm' ? 'Saluran Dibenarkan' : 'Allowed Channels'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'bm' 
                      ? 'Pilih saluran yang anak boleh lihat'
                      : 'Choose which channels your child can see'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {allChannels.map((channel) => {
                  const isEnabled = isChannelEnabled(channel.channel_id);
                  const Icon = getChannelIcon(channel);
                  const displayName = language === 'bm' && channel.channel_name_bm 
                    ? channel.channel_name_bm 
                    : channel.channel_name;
                  
                  return (
                    <div
                      key={channel.id}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-2xl transition-all duration-300",
                        isEnabled ? "bg-pastel-sky/30" : "bg-muted/50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          isEnabled ? "bg-white/70" : "bg-muted"
                        )}>
                          {channel.channel_thumbnail_url ? (
                            <img 
                              src={channel.channel_thumbnail_url} 
                              alt="" 
                              className="w-8 h-8 rounded-lg object-cover"
                            />
                          ) : (
                            <Icon className="w-5 h-5 text-foreground" />
                          )}
                        </div>
                        <div>
                          <span className="font-semibold text-foreground block">
                            {displayName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {channel.videoCount} {language === 'bm' ? 'video' : 'videos'}
                          </span>
                        </div>
                      </div>
                      <Switch
                        checked={isEnabled}
                        onCheckedChange={() => handleChannelToggle(channel.channel_id)}
                        disabled={channelSettingsLoading || channel.isLocked}
                      />
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Volume default */}
          <Card className="p-5 space-y-5 rounded-3xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-pastel-peach/50 flex items-center justify-center">
                <Volume2 className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-foreground">
                  {language === 'bm' ? 'Kelantangan Asal' : 'Default Volume'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {settings.volume_default}% - {settings.volume_default <= 30 
                    ? (language === 'bm' ? 'Lembut' : 'Soft') 
                    : settings.volume_default <= 60 
                      ? (language === 'bm' ? 'Sederhana' : 'Medium')
                      : (language === 'bm' ? 'Kuat' : 'Loud')}
                </p>
              </div>
            </div>

            <Slider
              value={[settings.volume_default]}
              min={10}
              max={100}
              step={10}
              onValueChange={handleVolumeChange}
              disabled={loading}
              className="py-2"
            />
            
            <p className="text-xs text-muted-foreground text-center">
              💡 {language === 'bm' 
                ? 'Kelantangan rendah lebih baik untuk kanak-kanak sensitif deria'
                : 'Lower volume is better for sensory-sensitive children'}
            </p>
          </Card>

          {/* Tracking toggle */}
          {canTrack && (
            <Card className="p-5 rounded-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-pastel-lavender/50 flex items-center justify-center">
                    {trackingEnabled ? (
                      <Eye className="w-6 h-6 text-primary" />
                    ) : (
                      <EyeOff className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-foreground">
                      {language === 'bm' ? 'Penjejakan Aktiviti' : 'Activity Tracking'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {trackingEnabled 
                        ? (language === 'bm' ? 'Aktif - lihat sejarah di Profil' : 'Active - view history in Profile')
                        : (language === 'bm' ? 'Dimatikan' : 'Disabled')}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={trackingEnabled}
                  onCheckedChange={async () => {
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
                  }}
                  disabled={trackingLoading}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                🔒 {language === 'bm' 
                  ? 'Sejarah disimpan 30 hari sahaja dan hanya ibu bapa boleh lihat.'
                  : 'History is kept for 30 days and only parents can view it.'}
              </p>
            </Card>
          )}

          {/* Custom Video Mode Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-foreground">
                {language === 'bm' ? 'Video Pilihan Ibu Bapa' : 'Parent Custom Videos'}
              </h2>
            </div>
            <CustomVideoManager />
          </div>

          {/* Safety note */}
          <Card variant="calm" className="p-5 border-0 rounded-3xl">
            <p className="text-sm text-foreground leading-relaxed text-center">
              🛡️ {language === 'bm' 
                ? 'Semua video AutiAlly disaring oleh pasukan kami. Video pilihan anda juga selamat untuk anak.'
                : 'All AutiAlly videos are screened by our team. Your custom videos are also safe for your child.'}
            </p>
          </Card>
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default VideoRoomSettings;
