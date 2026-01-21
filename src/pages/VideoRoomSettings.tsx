import React from 'react';
import { ArrowLeft, Clock, Volume2, Tv, Sparkles, MessageCircle, Waves, Calendar, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useLanguage } from '@/contexts/LanguageContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useVideoRoom } from '@/hooks/useVideoRoom';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import RequireChildGuard from '@/components/RequireChildGuard';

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

const VideoRoomSettings: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const { settings, updateSettings, loading, hasVideoRoomAccess } = useVideoRoom();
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
          ? (language === 'bm' ? 'Bilik Video dimatikan' : 'Video Room disabled')
          : (language === 'bm' ? 'Bilik Video dihidupkan' : 'Video Room enabled'),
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
                {language === 'bm' ? 'Tetapan Bilik Video' : 'Video Room Settings'}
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
                    {language === 'bm' ? 'Bilik Video' : 'Video Room'}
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
              {language === 'bm' 
                ? '💡 Kelantangan rendah lebih baik untuk kanak-kanak sensitif deria'
                : '💡 Lower volume is better for sensory-sensitive children'}
            </p>
          </Card>

          {/* Safety note */}
          <Card variant="calm" className="p-5 border-0 rounded-3xl">
            <p className="text-sm text-foreground leading-relaxed text-center">
              🛡️ {language === 'bm' 
                ? 'Semua video disaring dan dipilih oleh pasukan AutiAlly. Tiada iklan, tiada cadangan automatik, tiada kejutan.'
                : 'All videos are screened and curated by the AutiAlly team. No ads, no auto-suggestions, no surprises.'}
            </p>
          </Card>
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default VideoRoomSettings;
