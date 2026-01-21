import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, Trash2, Video, Tv, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface WhitelistedVideo {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  categories: string[];
  suggested_activity: string | null;
  suggested_activity_bm: string | null;
  is_active: boolean;
  duration_seconds: number | null;
}

const allCategories = ['abc', 'emosi', 'rutin', 'sensori', 'komunikasi'];

const categoryLabels: Record<string, { en: string; bm: string }> = {
  abc: { en: 'ABC', bm: 'ABC' },
  emosi: { en: 'Emotions', bm: 'Emosi' },
  rutin: { en: 'Routine', bm: 'Rutin' },
  sensori: { en: 'Sensory', bm: 'Sensori' },
  komunikasi: { en: 'Communication', bm: 'Komunikasi' },
};

const AdminVideoManager: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [videos, setVideos] = useState<WhitelistedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form state
  const [formVideoId, setFormVideoId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTitleBm, setFormTitleBm] = useState('');
  const [formCategories, setFormCategories] = useState<string[]>([]);
  const [formActivity, setFormActivity] = useState('');
  const [formActivityBm, setFormActivityBm] = useState('');
  const [formDuration, setFormDuration] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Check if user is admin
  const checkAdmin = useCallback(async () => {
    if (!user?.uid) {
      setIsAdmin(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.uid)
        .eq('role', 'admin')
        .maybeSingle();

      if (error) throw error;
      setIsAdmin(!!data);
    } catch (err) {
      console.error('Error checking admin status:', err);
      setIsAdmin(false);
    }
  }, [user?.uid]);

  // Fetch all videos (including inactive for admin)
  const fetchVideos = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('whitelisted_videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const typedVideos = (data || []).map(video => ({
        ...video,
        categories: (video.categories as unknown as string[]) || [],
      }));
      
      setVideos(typedVideos);
    } catch (err) {
      console.error('Error fetching videos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAdmin();
    fetchVideos();
  }, [checkAdmin, fetchVideos]);

  // Extract video ID from YouTube URL
  const extractVideoId = (input: string): string => {
    // Handle full YouTube URLs
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match) return match[1];
    }
    return input;
  };

  const handleAddVideo = async () => {
    if (!formVideoId || !formTitle || formCategories.length === 0) {
      toast({
        title: language === 'bm' ? 'Sila lengkapkan maklumat' : 'Please complete the form',
        variant: 'destructive',
      });
      return;
    }

    setFormSubmitting(true);
    try {
      const videoId = extractVideoId(formVideoId);
      const categories = formCategories as ("abc" | "emosi" | "komunikasi" | "rutin" | "sensori")[];

      const { error } = await supabase
        .from('whitelisted_videos')
        .insert([{
          video_id: videoId,
          title: formTitle,
          title_bm: formTitleBm || null,
          categories: categories,
          suggested_activity: formActivity || null,
          suggested_activity_bm: formActivityBm || null,
          duration_seconds: formDuration ? parseInt(formDuration) : null,
          added_by: user?.uid || 'unknown',
        }]);

      if (error) throw error;

      toast({
        title: language === 'bm' ? 'Video ditambah!' : 'Video added!',
      });

      // Reset form
      setFormVideoId('');
      setFormTitle('');
      setFormTitleBm('');
      setFormCategories([]);
      setFormActivity('');
      setFormActivityBm('');
      setFormDuration('');
      setDialogOpen(false);
      fetchVideos();
    } catch (err) {
      console.error('Error adding video:', err);
      toast({
        title: language === 'bm' ? 'Gagal menambah video' : 'Failed to add video',
        variant: 'destructive',
      });
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleToggleActive = async (videoId: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('whitelisted_videos')
        .update({ is_active: !currentActive })
        .eq('id', videoId);

      if (error) throw error;
      fetchVideos();
    } catch (err) {
      console.error('Error toggling video:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm(language === 'bm' ? 'Padam video ini?' : 'Delete this video?')) return;

    try {
      const { error } = await supabase
        .from('whitelisted_videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;
      
      toast({
        title: language === 'bm' ? 'Video dipadam' : 'Video deleted',
      });
      fetchVideos();
    } catch (err) {
      console.error('Error deleting video:', err);
      toast({
        title: language === 'bm' ? 'Gagal memadam' : 'Failed to delete',
        variant: 'destructive',
      });
    }
  };

  const toggleCategory = (category: string) => {
    setFormCategories(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  // Not admin - show access denied
  if (!loading && !isAdmin) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/50 px-4 py-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">Admin</h1>
          </div>
        </header>

        <div className="flex flex-col items-center justify-center p-8 mt-16">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <Tv className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            {language === 'bm' ? 'Akses Ditolak' : 'Access Denied'}
          </h2>
          <p className="text-muted-foreground text-center">
            {language === 'bm' 
              ? 'Anda tidak mempunyai kebenaran admin.'
              : 'You do not have admin permissions.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">
              {language === 'bm' ? 'Urus Video' : 'Manage Videos'}
            </h1>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="mimi" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                {language === 'bm' ? 'Tambah' : 'Add'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {language === 'bm' ? 'Tambah Video Baru' : 'Add New Video'}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'YouTube Video ID / URL' : 'YouTube Video ID / URL'}</Label>
                  <Input
                    value={formVideoId}
                    onChange={(e) => setFormVideoId(e.target.value)}
                    placeholder="e.g. dQw4w9WgXcQ or full URL"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Tajuk (English)' : 'Title (English)'}</Label>
                  <Input
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Video title"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Tajuk (BM)' : 'Title (Malay)'}</Label>
                  <Input
                    value={formTitleBm}
                    onChange={(e) => setFormTitleBm(e.target.value)}
                    placeholder="Tajuk video"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Kategori' : 'Categories'}</Label>
                  <div className="flex flex-wrap gap-2">
                    {allCategories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                          formCategories.includes(cat)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {categoryLabels[cat][language]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Durasi (saat)' : 'Duration (seconds)'}</Label>
                  <Input
                    type="number"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    placeholder="180"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Aktiviti Cadangan (EN)' : 'Suggested Activity (EN)'}</Label>
                  <Textarea
                    value={formActivity}
                    onChange={(e) => setFormActivity(e.target.value)}
                    placeholder="Practice writing letters..."
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{language === 'bm' ? 'Aktiviti Cadangan (BM)' : 'Suggested Activity (Malay)'}</Label>
                  <Textarea
                    value={formActivityBm}
                    onChange={(e) => setFormActivityBm(e.target.value)}
                    placeholder="Latihan menulis huruf..."
                    rows={2}
                  />
                </div>

                <Button
                  className="w-full"
                  variant="mimi"
                  onClick={handleAddVideo}
                  disabled={formSubmitting}
                >
                  {formSubmitting 
                    ? (language === 'bm' ? 'Menyimpan...' : 'Saving...')
                    : (language === 'bm' ? 'Tambah Video' : 'Add Video')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="p-4 space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="h-24 animate-pulse bg-muted" />
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Video className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {language === 'bm' ? 'Tiada video lagi.' : 'No videos yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {videos.map(video => (
              <Card 
                key={video.id} 
                className={cn(
                  "p-4",
                  !video.is_active && "opacity-50"
                )}
              >
                <div className="flex gap-3">
                  {/* Thumbnail */}
                  <div className="w-24 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    <img
                      src={`https://img.youtube.com/vi/${video.video_id}/mqdefault.jpg`}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">
                      {video.title}
                    </h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {video.categories.map(cat => (
                        <Badge key={cat} variant="secondary" className="text-xs">
                          {categoryLabels[cat]?.[language] || cat}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <a
                      href={`https://youtube.com/watch?v=${video.video_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <Switch
                      checked={video.is_active}
                      onCheckedChange={() => handleToggleActive(video.id, video.is_active)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteVideo(video.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Stats */}
        <Card className="p-4 mt-6">
          <p className="text-sm text-muted-foreground">
            {language === 'bm' 
              ? `Jumlah: ${videos.length} video (${videos.filter(v => v.is_active).length} aktif)`
              : `Total: ${videos.length} videos (${videos.filter(v => v.is_active).length} active)`}
          </p>
        </Card>
      </main>
    </div>
  );
};

export default AdminVideoManager;
