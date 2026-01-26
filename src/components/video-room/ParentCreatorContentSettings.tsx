import React, { useState } from 'react';
import { Users, Clock, GraduationCap, ChevronRight, AlertCircle, Sparkles, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useParentCreatorSettings, ApprovedCreator } from '@/hooks/useParentCreatorSettings';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { cn } from '@/lib/utils';

const timeLimitOptions = [10, 15, 20, 30, 45, 60];

const ParentCreatorContentSettings: React.FC = () => {
  const { language } = useLanguage();
  const { profile } = useFirestoreProfile();
  const { 
    settings, 
    approvedCreators, 
    loading, 
    updateSettings, 
    toggleCreator, 
    isCreatorEnabled 
  } = useParentCreatorSettings();

  const [showCreatorListDialog, setShowCreatorListDialog] = useState(false);

  const hasExpertAccess = profile.subscription === 'expert' || profile.subscription === 'expert_plus';
  const hasExpertPlusAccess = profile.subscription === 'expert_plus';

  if (!hasExpertAccess) {
    return (
      <Card className="p-5 rounded-3xl bg-muted/50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
            <Users className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-foreground">
              {language === 'bm' ? 'Kandungan Pencipta' : 'Creator Content'}
            </p>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' 
                ? 'Naik taraf ke Expert untuk akses'
                : 'Upgrade to Expert for access'}
            </p>
          </div>
          <Badge className="bg-primary/10 text-primary rounded-full">Expert</Badge>
        </div>
      </Card>
    );
  }

  const handleToggleCreatorContent = async () => {
    try {
      await updateSettings({ creator_content_enabled: !settings?.creator_content_enabled });
    } catch (err) {
      console.error('Error toggling creator content:', err);
    }
  };

  const handleToggleSchoolContent = async () => {
    try {
      await updateSettings({ school_content_enabled: !settings?.school_content_enabled });
    } catch (err) {
      console.error('Error toggling school content:', err);
    }
  };

  const handleTimeLimitChange = async (minutes: number) => {
    try {
      await updateSettings({ daily_creator_limit_minutes: minutes });
    } catch (err) {
      console.error('Error updating time limit:', err);
    }
  };

  const enabledCreatorCount = settings?.enabled_creator_ids?.length || 0;

  return (
    <div className="space-y-4">
      {/* Creator Content Toggle */}
      <Card className="p-5 rounded-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pastel-lavender to-pastel-mint flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground">
                {language === 'bm' ? 'Kandungan Pencipta' : 'Creator Content'}
              </p>
              <p className="text-sm text-muted-foreground">
                {settings?.creator_content_enabled 
                  ? (language === 'bm' ? 'Aktif' : 'Active')
                  : (language === 'bm' ? 'Dimatikan' : 'Disabled')}
              </p>
            </div>
          </div>
          <Switch
            checked={settings?.creator_content_enabled || false}
            onCheckedChange={handleToggleCreatorContent}
            disabled={loading}
          />
        </div>

        {settings?.creator_content_enabled && (
          <div className="pt-4 border-t border-border/50 space-y-4">
            {/* Time limit for creator content */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  {language === 'bm' ? 'Had masa harian' : 'Daily time limit'}
                </p>
                <span className="text-sm text-primary font-semibold ml-auto">
                  {settings.daily_creator_limit_minutes} {language === 'bm' ? 'minit' : 'min'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {timeLimitOptions.map(mins => (
                  <button
                    key={mins}
                    onClick={() => handleTimeLimitChange(mins)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      settings.daily_creator_limit_minutes === mins
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    )}
                    disabled={loading}
                  >
                    {mins}
                  </button>
                ))}
              </div>
            </div>

            {/* Select Creators */}
            <Button
              variant="outline"
              className="w-full justify-between rounded-2xl h-auto py-3"
              onClick={() => setShowCreatorListDialog(true)}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span>
                  {language === 'bm' ? 'Pilih Pencipta' : 'Select Creators'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="rounded-full">
                  {enabledCreatorCount} {language === 'bm' ? 'dipilih' : 'selected'}
                </Badge>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </Button>

            {enabledCreatorCount === 0 && (
              <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-xl">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">
                  {language === 'bm' 
                    ? 'Tiada pencipta dipilih. Pilih pencipta untuk memaparkan kandungan mereka kepada anak.'
                    : 'No creators selected. Select creators to show their content to your child.'}
                </p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* School Content Toggle (Expert Plus only) */}
      <Card className={cn(
        "p-5 rounded-3xl",
        !hasExpertPlusAccess && "opacity-60"
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center",
              hasExpertPlusAccess ? "bg-gradient-to-br from-pastel-sky to-pastel-mint" : "bg-muted"
            )}>
              <GraduationCap className={cn(
                "w-6 h-6",
                hasExpertPlusAccess ? "text-primary" : "text-muted-foreground"
              )} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-bold text-foreground">
                  {language === 'bm' ? 'Kandungan Sekolah' : 'School Content'}
                </p>
                {!hasExpertPlusAccess && (
                  <Badge className="bg-amber-100 text-amber-700 rounded-full text-xs">
                    Expert Plus
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {hasExpertPlusAccess 
                  ? (settings?.school_content_enabled 
                      ? (language === 'bm' ? 'Aktif' : 'Active')
                      : (language === 'bm' ? 'Dimatikan' : 'Disabled'))
                  : (language === 'bm' ? 'Naik taraf untuk akses' : 'Upgrade for access')}
              </p>
            </div>
          </div>
          <Switch
            checked={settings?.school_content_enabled || false}
            onCheckedChange={handleToggleSchoolContent}
            disabled={loading || !hasExpertPlusAccess}
          />
        </div>
      </Card>

      {/* Creator List Dialog */}
      <Dialog open={showCreatorListDialog} onOpenChange={setShowCreatorListDialog}>
        <DialogContent className="max-w-md rounded-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {language === 'bm' ? 'Pilih Pencipta' : 'Select Creators'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 py-4">
            {approvedCreators.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {language === 'bm' 
                    ? 'Tiada pencipta tersedia buat masa ini'
                    : 'No creators available yet'}
                </p>
              </div>
            ) : (
              approvedCreators.map((creator) => (
                <CreatorToggleCard
                  key={creator.id}
                  creator={creator}
                  language={language}
                  isEnabled={isCreatorEnabled(creator.id)}
                  onToggle={() => toggleCreator(creator.id)}
                  loading={loading}
                />
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Creator Toggle Card Component
interface CreatorToggleCardProps {
  creator: ApprovedCreator;
  language: 'en' | 'bm';
  isEnabled: boolean;
  onToggle: () => void;
  loading: boolean;
}

const CreatorToggleCard: React.FC<CreatorToggleCardProps> = ({ 
  creator, 
  language, 
  isEnabled, 
  onToggle, 
  loading 
}) => {
  return (
    <Card 
      className={cn(
        "p-4 rounded-2xl cursor-pointer transition-all",
        isEnabled && "ring-2 ring-primary bg-primary/5"
      )}
      onClick={onToggle}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            isEnabled ? "bg-primary text-white" : "bg-muted"
          )}>
            {creator.school_name ? (
              <GraduationCap className="w-5 h-5" />
            ) : (
              <Users className="w-5 h-5" />
            )}
          </div>
          <div>
            <p className="font-semibold text-foreground">{creator.display_name}</p>
            <p className="text-xs text-muted-foreground">
              {creator.videoCount} {language === 'bm' ? 'video' : 'videos'}
              {creator.school_name && ` • ${creator.school_name}`}
            </p>
          </div>
        </div>
        {isEnabled && <Check className="w-5 h-5 text-primary" />}
      </div>
      {creator.bio && (
        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
          {creator.bio}
        </p>
      )}
    </Card>
  );
};

export default ParentCreatorContentSettings;