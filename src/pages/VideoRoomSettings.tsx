import React from 'react';
import { ArrowLeft, Clock, Volume2, Tv, Sparkles } from 'lucide-react';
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

const categoryConfig: Record<string, { label: { en: string; bm: string }; color: string }> = {
  abc: { 
    label: { en: 'ABC', bm: 'ABC' }, 
    color: 'bg-pastel-mint' 
  },
  emosi: { 
    label: { en: 'Emotions', bm: 'Emosi' }, 
    color: 'bg-pastel-peach' 
  },
  rutin: { 
    label: { en: 'Routine', bm: 'Rutin' }, 
    color: 'bg-pastel-sky' 
  },
  sensori: { 
    label: { en: 'Sensory', bm: 'Sensori' }, 
    color: 'bg-pastel-lavender' 
  },
  komunikasi: { 
    label: { en: 'Communication', bm: 'Komunikasi' }, 
    color: 'bg-pastel-cream' 
  },
};

const VideoRoomSettings: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { activeChild } = useActiveChild();
  const { settings, updateSettings, loading } = useVideoRoom();
  const { toast } = useToast();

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

  const handleAutoplayToggle = async () => {
    try {
      await updateSettings({ autoplay_enabled: !settings.autoplay_enabled });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  return (
    <RequireChildGuard>
      <div className="min-h-screen bg-background pb-24">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/50 px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">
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

        <main className="p-4 space-y-6">
          {/* Enable/Disable toggle */}
          <Card variant="interactive" className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Tv className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {language === 'bm' ? 'Hidupkan Bilik Video' : 'Enable Video Room'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'bm' 
                      ? 'Benarkan anak akses video pendidikan'
                      : 'Allow child to access educational videos'}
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
          <Card className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pastel-sky/50 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  {language === 'bm' ? 'Had Masa Harian' : 'Daily Time Limit'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {settings.daily_time_limit_minutes} {language === 'bm' ? 'minit' : 'minutes'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {timeLimitOptions.map(mins => (
                <button
                  key={mins}
                  onClick={() => handleTimeLimitChange(mins)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all",
                    settings.daily_time_limit_minutes === mins
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                  disabled={loading}
                >
                  {mins} {language === 'bm' ? 'min' : 'min'}
                </button>
              ))}
            </div>
          </Card>

          {/* Allowed categories */}
          <Card className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pastel-lavender/50 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  {language === 'bm' ? 'Kategori Dibenarkan' : 'Allowed Categories'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' 
                    ? 'Pilih kategori video yang boleh ditonton'
                    : 'Select which video categories can be watched'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {Object.entries(categoryConfig).map(([key, config]) => {
                const isEnabled = settings.allowed_categories.includes(key);
                return (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl transition-all",
                      isEnabled ? config.color : "bg-muted"
                    )}
                  >
                    <span className="font-medium text-foreground">
                      {config.label[language]}
                    </span>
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
          <Card className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pastel-peach/50 flex items-center justify-center">
                <Volume2 className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">
                  {language === 'bm' ? 'Kelantangan Asal' : 'Default Volume'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {settings.volume_default}%
                </p>
              </div>
            </div>

            <Slider
              value={[settings.volume_default]}
              min={0}
              max={100}
              step={5}
              onValueChange={handleVolumeChange}
              disabled={loading}
            />
          </Card>

          {/* Autoplay toggle */}
          <Card variant="interactive" className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">
                  {language === 'bm' ? 'Autoplay' : 'Autoplay'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {language === 'bm' 
                    ? 'Main video seterusnya secara automatik (tidak disyorkan)'
                    : 'Auto-play next video (not recommended)'}
                </p>
              </div>
              <Switch
                checked={settings.autoplay_enabled}
                onCheckedChange={handleAutoplayToggle}
                disabled={loading}
              />
            </div>
          </Card>

          {/* Safety note */}
          <div className="p-4 rounded-2xl bg-pastel-mint/30 border border-pastel-mint">
            <p className="text-sm text-foreground">
              🛡️ {language === 'bm' 
                ? 'Semua video disaring dan dipilih oleh pasukan AutiAlly untuk keselamatan dan pembelajaran.'
                : 'All videos are screened and curated by the AutiAlly team for safety and learning.'}
            </p>
          </div>
        </main>
      </div>
    </RequireChildGuard>
  );
};

export default VideoRoomSettings;
