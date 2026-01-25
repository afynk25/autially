import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff, 
  Play, 
  ExternalLink,
  MessageCircle,
  Calendar,
  GraduationCap,
  Music,
  Tv,
  Sparkles,
  Waves,
  Users,
  X,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCustomVideos, CustomVideoCategory } from '@/hooks/useCustomVideos';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const categoryConfig: Record<string, { 
  label: { en: string; bm: string }; 
  icon: React.ElementType;
  color: string;
}> = {
  speech: { 
    label: { en: 'Speech', bm: 'Pertuturan' }, 
    icon: MessageCircle,
    color: 'bg-pastel-mint',
  },
  daily_skills: { 
    label: { en: 'Daily Skills', bm: 'Kemahiran Harian' }, 
    icon: Calendar,
    color: 'bg-pastel-sky',
  },
  school: { 
    label: { en: 'School', bm: 'Sekolah' }, 
    icon: GraduationCap,
    color: 'bg-pastel-lavender',
  },
  music: { 
    label: { en: 'Music', bm: 'Muzik' }, 
    icon: Music,
    color: 'bg-pastel-peach',
  },
  cartoon: { 
    label: { en: 'Cartoon', bm: 'Kartun' }, 
    icon: Tv,
    color: 'bg-amber-100',
  },
  custom: { 
    label: { en: 'Custom', bm: 'Lain-lain' }, 
    icon: Sparkles,
    color: 'bg-gray-100',
  },
  sensory_calm: { 
    label: { en: 'Sensory Calm', bm: 'Deria Tenang' }, 
    icon: Waves,
    color: 'bg-blue-100',
  },
  social_stories: { 
    label: { en: 'Social Stories', bm: 'Cerita Sosial' }, 
    icon: Users,
    color: 'bg-pink-100',
  },
};

interface CustomVideoManagerProps {
  isTeacher?: boolean;
}

const CustomVideoManager: React.FC<CustomVideoManagerProps> = ({ isTeacher = false }) => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const {
    videos,
    settings,
    loading,
    hasAccess,
    isExpertPlus,
    addVideo,
    updateVideo,
    deleteVideo,
    toggleVideoActive,
    updateSettings,
    categoryOptions,
    extractVideoId,
  } = useCustomVideos();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formUrl, setFormUrl] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTitleBm, setFormTitleBm] = useState('');
  const [formCategory, setFormCategory] = useState<CustomVideoCategory>('custom');
  const [formNotes, setFormNotes] = useState('');
  const [formTags, setFormTags] = useState('');

  // URL validation preview
  const [urlPreview, setUrlPreview] = useState<string | null>(null);

  const resetForm = () => {
    setFormUrl('');
    setFormTitle('');
    setFormTitleBm('');
    setFormCategory('custom');
    setFormNotes('');
    setFormTags('');
    setUrlPreview(null);
  };

  const handleUrlChange = (url: string) => {
    setFormUrl(url);
    const videoId = extractVideoId(url);
    setUrlPreview(videoId);
  };

  const handleAddVideo = async () => {
    if (!formUrl || !formTitle) {
      toast({
        title: language === 'bm' ? 'Sila isi semua maklumat' : 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await addVideo({
        url: formUrl,
        title: formTitle,
        title_bm: formTitleBm || undefined,
        category: formCategory,
        notes: formNotes || undefined,
        tags: formTags ? formTags.split(',').map(t => t.trim()).filter(Boolean) : undefined,
        role: isTeacher ? 'teacher' : 'parent',
      });

      toast({
        title: language === 'bm' ? 'Video berjaya ditambah! 🎉' : 'Video added successfully! 🎉',
      });

      resetForm();
      setShowAddDialog(false);
    } catch (err) {
      toast({
        title: language === 'bm' ? 'Gagal menambah video' : 'Failed to add video',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm(language === 'bm' ? 'Padam video ini?' : 'Delete this video?')) return;

    try {
      await deleteVideo(videoId);
      toast({
        title: language === 'bm' ? 'Video dipadam' : 'Video deleted',
      });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const handlePreview = (youtubeId: string) => {
    setPreviewVideoId(youtubeId);
    setShowPreviewDialog(true);
  };

  if (!hasAccess) {
    return (
      <Card className="p-6 text-center rounded-3xl">
        <Sparkles className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">
          {language === 'bm' 
            ? 'Naik taraf ke Mimi Expert untuk menambah video anda sendiri'
            : 'Upgrade to Mimi Expert to add your own videos'}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Toggle */}
      <Card variant="interactive" className="p-5 rounded-3xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-pastel-lavender flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground text-lg">
                {isTeacher 
                  ? (language === 'bm' ? 'Saluran Sekolah' : 'School Channel')
                  : (language === 'bm' ? 'Video Pilihan Saya' : 'My Parent Picks')}
              </p>
              <p className="text-sm text-muted-foreground">
                {settings.custom_mode_enabled 
                  ? (language === 'bm' ? 'Aktif - anak boleh tonton' : 'Active - child can watch')
                  : (language === 'bm' ? 'Dimatikan' : 'Disabled')}
              </p>
            </div>
          </div>
          <Switch
            checked={settings.custom_mode_enabled}
            onCheckedChange={(enabled) => updateSettings({ custom_mode_enabled: enabled })}
            disabled={loading}
          />
        </div>
      </Card>

      {/* Time limit for custom videos */}
      {settings.custom_mode_enabled && (
        <Card className="p-5 rounded-3xl">
          <p className="font-semibold text-foreground mb-3">
            {language === 'bm' ? 'Had Masa Video Custom' : 'Custom Video Time Limit'}
          </p>
          <div className="flex flex-wrap gap-2">
            {[10, 15, 20, 30, 45, 60].map(mins => (
              <button
                key={mins}
                onClick={() => updateSettings({ daily_time_limit_minutes: mins })}
                className={cn(
                  "px-4 py-2 rounded-2xl text-sm font-semibold transition-all",
                  settings.daily_time_limit_minutes === mins
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted"
                )}
              >
                {mins} min
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Add Video Button */}
      <Button
        onClick={() => setShowAddDialog(true)}
        className="w-full rounded-2xl py-6 text-lg font-semibold"
        variant="default"
      >
        <Plus className="w-5 h-5 mr-2" />
        {language === 'bm' ? 'Tambah Video YouTube' : 'Add YouTube Video'}
      </Button>

      {/* Video List */}
      <div className="space-y-3">
        {videos.length === 0 ? (
          <Card className="p-8 text-center rounded-3xl">
            <Play className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {language === 'bm' 
                ? 'Belum ada video. Tambah video YouTube pertama anda!'
                : 'No videos yet. Add your first YouTube video!'}
            </p>
          </Card>
        ) : (
          videos.map(video => {
            const catConfig = categoryConfig[video.category] || categoryConfig.custom;
            const Icon = catConfig.icon;

            return (
              <Card 
                key={video.id} 
                className={cn(
                  "p-4 rounded-2xl transition-all",
                  !video.is_active && "opacity-60"
                )}
              >
                <div className="flex gap-3">
                  {/* Thumbnail */}
                  <div 
                    className="relative w-24 h-16 rounded-xl overflow-hidden bg-muted flex-shrink-0 cursor-pointer group"
                    onClick={() => handlePreview(video.youtube_video_id)}
                  >
                    {video.thumbnail_url ? (
                      <img 
                        src={video.thumbnail_url} 
                        alt="" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Play className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm line-clamp-1">
                      {language === 'bm' && video.title_bm ? video.title_bm : video.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className={cn("text-xs", catConfig.color)}>
                        <Icon className="w-3 h-3 mr-1" />
                        {catConfig.label[language]}
                      </Badge>
                    </div>
                    {video.notes && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {video.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toggleVideoActive(video.id)}
                    >
                      {video.is_active ? (
                        <Eye className="w-4 h-4 text-primary" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDeleteVideo(video.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Add Video Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle>
              {language === 'bm' ? 'Tambah Video YouTube' : 'Add YouTube Video'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* URL Input */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {language === 'bm' ? 'URL YouTube' : 'YouTube URL'} *
              </label>
              <Input
                placeholder="https://youtube.com/watch?v=..."
                value={formUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="mt-1 rounded-xl"
              />
              {urlPreview && (
                <div className="mt-2 p-2 bg-muted/50 rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-muted-foreground">ID: {urlPreview}</span>
                  <img 
                    src={`https://img.youtube.com/vi/${urlPreview}/default.jpg`}
                    alt=""
                    className="w-12 h-9 rounded ml-auto"
                  />
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {language === 'bm' ? 'Tajuk' : 'Title'} *
              </label>
              <Input
                placeholder={language === 'bm' ? 'Nama video...' : 'Video name...'}
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="mt-1 rounded-xl"
              />
            </div>

            {/* Title BM (optional) */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {language === 'bm' ? 'Tajuk (Bahasa Melayu)' : 'Title (Malay)'} 
                <span className="text-muted-foreground ml-1">{language === 'bm' ? '(pilihan)' : '(optional)'}</span>
              </label>
              <Input
                placeholder="Nama dalam BM..."
                value={formTitleBm}
                onChange={(e) => setFormTitleBm(e.target.value)}
                className="mt-1 rounded-xl"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {language === 'bm' ? 'Kategori' : 'Category'}
              </label>
              <Select value={formCategory} onValueChange={(v) => setFormCategory(v as CustomVideoCategory)}>
                <SelectTrigger className="mt-1 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map(cat => {
                    const config = categoryConfig[cat] || categoryConfig.custom;
                    const CatIcon = config.icon;
                    return (
                      <SelectItem key={cat} value={cat}>
                        <div className="flex items-center gap-2">
                          <CatIcon className="w-4 h-4" />
                          {config.label[language]}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Tags */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {language === 'bm' ? 'Tag' : 'Tags'}
                <span className="text-muted-foreground ml-1">{language === 'bm' ? '(pisah dengan koma)' : '(comma separated)'}</span>
              </label>
              <Input
                placeholder="week1, math, therapy..."
                value={formTags}
                onChange={(e) => setFormTags(e.target.value)}
                className="mt-1 rounded-xl"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {language === 'bm' ? 'Nota' : 'Notes'}
                <span className="text-muted-foreground ml-1">{language === 'bm' ? '(pilihan)' : '(optional)'}</span>
              </label>
              <Textarea
                placeholder={language === 'bm' ? 'Nota untuk diri sendiri...' : 'Notes for yourself...'}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="mt-1 rounded-xl resize-none"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                resetForm();
                setShowAddDialog(false);
              }}
              className="rounded-xl"
            >
              {language === 'bm' ? 'Batal' : 'Cancel'}
            </Button>
            <Button
              onClick={handleAddVideo}
              disabled={!formUrl || !formTitle || !urlPreview || isSubmitting}
              className="rounded-xl"
            >
              {isSubmitting ? (
                <span className="animate-pulse">{language === 'bm' ? 'Menyimpan...' : 'Saving...'}</span>
              ) : (
                language === 'bm' ? 'Tambah Video' : 'Add Video'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden">
          <div className="relative pt-[56.25%] bg-black">
            {previewVideoId && (
              <iframe
                className="absolute inset-0 w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${previewVideoId}?rel=0&modestbranding=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
          <div className="p-4 flex justify-between items-center bg-background">
            <a
              href={`https://youtube.com/watch?v=${previewVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <ExternalLink className="w-4 h-4" />
              {language === 'bm' ? 'Buka di YouTube' : 'Open in YouTube'}
            </a>
            <Button
              variant="outline"
              onClick={() => setShowPreviewDialog(false)}
              className="rounded-xl"
            >
              {language === 'bm' ? 'Tutup' : 'Close'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomVideoManager;
