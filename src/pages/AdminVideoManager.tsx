import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Plus, Trash2, Video, Tv, ExternalLink, MessageCircle, Waves, Calendar, Users, Layers, Pencil, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import AdminChannelManager from '@/components/admin/AdminChannelManager';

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
  min_tier: string;
  channel_id: string | null;
}

interface Channel {
  id: string;
  channel_id: string;
  channel_name: string;
}

const allCategories = ['speech', 'sensory_calm', 'daily_skills', 'social_stories'];

const categoryConfig: Record<string, { label: { en: string; bm: string }; icon: React.ElementType; color: string }> = {
  speech: { 
    label: { en: 'Speech', bm: 'Pertuturan' }, 
    icon: MessageCircle, 
    color: 'bg-pastel-mint' 
  },
  sensory_calm: { 
    label: { en: 'Sensory Calm', bm: 'Deria Tenang' }, 
    icon: Waves, 
    color: 'bg-pastel-lavender' 
  },
  daily_skills: { 
    label: { en: 'Daily Skills', bm: 'Kemahiran Harian' }, 
    icon: Calendar, 
    color: 'bg-pastel-sky' 
  },
  social_stories: { 
    label: { en: 'Social Stories', bm: 'Cerita Sosial' }, 
    icon: Users, 
    color: 'bg-pastel-peach' 
  },
};

const AdminVideoManager: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [videos, setVideos] = useState<WhitelistedVideo[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('videos');

  // Form state
  const [formVideoId, setFormVideoId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTitleBm, setFormTitleBm] = useState('');
  const [formCategories, setFormCategories] = useState<string[]>([]);
  const [formActivity, setFormActivity] = useState('');
  const [formActivityBm, setFormActivityBm] = useState('');
  const [formDuration, setFormDuration] = useState('');
  const [formMinTier, setFormMinTier] = useState('expert');
  const [formChannelId, setFormChannelId] = useState<string>('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  
  // Edit state
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editChannelId, setEditChannelId] = useState<string>('');
  const [editMinTier, setEditMinTier] = useState<string>('expert');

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

  // Fetch all videos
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
        min_tier: video.min_tier || 'expert',
        channel_id: video.channel_id || null,
      }));
      
      setVideos(typedVideos);
    } catch (err) {
      console.error('Error fetching videos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all channels
  const fetchChannels = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('whitelisted_channels')
        .select('id, channel_id, channel_name')
        .eq('is_active', true)
        .order('channel_name');

      if (error) throw error;
      setChannels(data || []);
    } catch (err) {
      console.error('Error fetching channels:', err);
    }
  }, []);

  useEffect(() => {
    checkAdmin();
    fetchVideos();
    fetchChannels();
  }, [checkAdmin, fetchVideos, fetchChannels]);

  // Extract video ID from YouTube URL
  const extractVideoId = (input: string): string => {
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

  const resetForm = () => {
    setFormVideoId('');
    setFormTitle('');
    setFormTitleBm('');
    setFormCategories([]);
    setFormActivity('');
    setFormActivityBm('');
    setFormDuration('');
    setFormMinTier('expert');
    setFormChannelId('');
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

      const { error } = await supabase
        .from('whitelisted_videos')
        .insert([{
          video_id: videoId,
          title: formTitle,
          title_bm: formTitleBm || null,
          categories: formCategories,
          suggested_activity: formActivity || null,
          suggested_activity_bm: formActivityBm || null,
          duration_seconds: formDuration ? parseInt(formDuration) : null,
          min_tier: formMinTier,
          channel_id: formChannelId || null,
          added_by: user?.uid || 'unknown',
        }]);

      if (error) throw error;

      toast({ title: language === 'bm' ? 'Video ditambah!' : 'Video added!' });
      resetForm();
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
      toast({ title: language === 'bm' ? 'Ralat' : 'Error', variant: 'destructive' });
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
      toast({ title: language === 'bm' ? 'Video dipadam' : 'Video deleted' });
      fetchVideos();
    } catch (err) {
      console.error('Error deleting video:', err);
      toast({ title: language === 'bm' ? 'Gagal memadam' : 'Failed to delete', variant: 'destructive' });
    }
  };

  const toggleCategory = (category: string) => {
    setFormCategories(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const getChannelName = (channelId: string | null) => {
    if (!channelId) return null;
    const channel = channels.find(c => c.channel_id === channelId);
    return channel?.channel_name || channelId;
  };

  // Start editing a video
  const startEditingVideo = (video: WhitelistedVideo) => {
    setEditingVideoId(video.id);
    setEditChannelId(video.channel_id || '');
    setEditMinTier(video.min_tier);
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingVideoId(null);
    setEditChannelId('');
    setEditMinTier('expert');
  };

  // Save video edit
  const handleSaveVideoEdit = async (videoId: string) => {
    try {
      const { error } = await supabase
        .from('whitelisted_videos')
        .update({ 
          channel_id: editChannelId || null,
          min_tier: editMinTier,
        })
        .eq('id', videoId);

      if (error) throw error;

      toast({ title: language === 'bm' ? 'Video dikemas kini' : 'Video updated' });
      cancelEditing();
      fetchVideos();
    } catch (err) {
      console.error('Error updating video:', err);
      toast({ title: language === 'bm' ? 'Gagal mengemas kini' : 'Failed to update', variant: 'destructive' });
    }
  };

  // Not admin - show access denied
  if (!loading && !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
        <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">Admin</h1>
          </div>
        </header>

        <div className="flex flex-col items-center justify-center p-8 mt-16">
          <div className="w-24 h-24 rounded-3xl bg-destructive/10 flex items-center justify-center mb-6">
            <Tv className="w-12 h-12 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">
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
    <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">
            {language === 'bm' ? 'Admin Panel' : 'Admin Panel'}
          </h1>
        </div>
      </header>

      <main className="p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="videos" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              {language === 'bm' ? 'Video' : 'Videos'}
            </TabsTrigger>
            <TabsTrigger value="channels" className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              {language === 'bm' ? 'Saluran' : 'Channels'}
            </TabsTrigger>
          </TabsList>

          {/* Videos Tab */}
          <TabsContent value="videos" className="space-y-4">
            {/* Add Video Button */}
            <div className="flex justify-end">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="mimi" size="sm" className="rounded-xl">
                    <Plus className="w-4 h-4 mr-1" />
                    {language === 'bm' ? 'Tambah Video' : 'Add Video'}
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
                      <Label>YouTube Video ID / URL</Label>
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

                    {/* Channel Selection */}
                    <div className="space-y-2">
                      <Label>{language === 'bm' ? 'Saluran' : 'Channel'}</Label>
                      <Select value={formChannelId} onValueChange={setFormChannelId}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder={language === 'bm' ? 'Pilih saluran...' : 'Select channel...'} />
                        </SelectTrigger>
                        <SelectContent>
                          {channels.map(channel => (
                            <SelectItem key={channel.channel_id} value={channel.channel_id}>
                              {channel.channel_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>{language === 'bm' ? 'Kategori' : 'Categories'}</Label>
                      <div className="flex flex-wrap gap-2">
                        {allCategories.map(cat => {
                          const config = categoryConfig[cat];
                          const Icon = config.icon;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => toggleCategory(cat)}
                              className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all",
                                formCategories.includes(cat)
                                  ? `${config.color} text-foreground`
                                  : "bg-muted text-muted-foreground"
                              )}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {config.label[language]}
                            </button>
                          );
                        })}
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
                      <Label>{language === 'bm' ? 'Tier Minimum' : 'Minimum Tier'}</Label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setFormMinTier('expert')}
                          className={cn(
                            "flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all",
                            formMinTier === 'expert'
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          Expert
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormMinTier('expert_plus')}
                          className={cn(
                            "flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-all",
                            formMinTier === 'expert_plus'
                              ? "bg-premium-gold text-white"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          Expert Plus
                        </button>
                      </div>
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
                      className="w-full rounded-xl"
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

            {/* Video List */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="h-24 animate-pulse bg-muted rounded-2xl" />
                ))}
              </div>
            ) : videos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Video className="w-16 h-16 text-muted-foreground mb-4" />
                <p className="text-lg text-muted-foreground">
                  {language === 'bm' ? 'Tiada video lagi.' : 'No videos yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {videos.map(video => {
                  const primaryCat = video.categories[0];
                  const catConfig = categoryConfig[primaryCat];
                  const channelName = getChannelName(video.channel_id);
                  const isEditing = editingVideoId === video.id;
                  
                  return (
                    <Card 
                      key={video.id} 
                      className={cn(
                        "p-4 rounded-2xl",
                        !video.is_active && "opacity-50",
                        isEditing && "ring-2 ring-primary"
                      )}
                    >
                      <div className="flex gap-3">
                        {/* Thumbnail */}
                        <div className="w-28 h-20 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={`https://img.youtube.com/vi/${video.video_id}/mqdefault.jpg`}
                            alt={video.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-foreground truncate">
                            {video.title}
                          </h3>
                          
                          {isEditing ? (
                            <div className="space-y-2 mt-2">
                              {/* Channel selector */}
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">📺</span>
                                <Select value={editChannelId} onValueChange={setEditChannelId}>
                                  <SelectTrigger className="h-7 text-xs rounded-lg flex-1">
                                    <SelectValue placeholder="Select channel..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {channels.map(channel => (
                                      <SelectItem key={channel.channel_id} value={channel.channel_id}>
                                        {channel.channel_name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              
                              {/* Tier selector */}
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditMinTier('expert')}
                                  className={cn(
                                    "px-2 py-1 rounded-lg text-xs font-medium transition-all",
                                    editMinTier === 'expert'
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground"
                                  )}
                                >
                                  Expert
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditMinTier('expert_plus')}
                                  className={cn(
                                    "px-2 py-1 rounded-lg text-xs font-medium transition-all",
                                    editMinTier === 'expert_plus'
                                      ? "bg-premium-gold text-white"
                                      : "bg-muted text-muted-foreground"
                                  )}
                                >
                                  Expert+
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              {channelName && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  📺 {channelName}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-1">
                                {video.categories.slice(0, 2).map(cat => {
                                  const config = categoryConfig[cat];
                                  if (!config) return null;
                                  return (
                                    <Badge 
                                      key={cat} 
                                      variant="secondary" 
                                      className={cn("text-xs", config.color)}
                                    >
                                      {config.label[language]}
                                    </Badge>
                                  );
                                })}
                                {video.min_tier === 'expert_plus' && (
                                  <Badge className="text-xs bg-premium-gold text-white border-0">
                                    Plus
                                  </Badge>
                                )}
                              </div>
                            </>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleSaveVideoEdit(video.id)}
                                className="text-primary hover:text-primary rounded-lg h-8 w-8"
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={cancelEditing}
                                className="text-muted-foreground hover:text-foreground rounded-lg h-8 w-8"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => startEditingVideo(video)}
                                className="text-muted-foreground hover:text-foreground rounded-lg h-8 w-8"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <a
                                href={`https://youtube.com/watch?v=${video.video_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-muted-foreground hover:text-foreground rounded-lg"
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
                                className="text-destructive hover:text-destructive rounded-lg h-8 w-8"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Stats */}
            <Card variant="calm" className="p-4 mt-6 rounded-2xl border-0">
              <p className="text-sm text-muted-foreground text-center">
                {language === 'bm' 
                  ? `Jumlah: ${videos.length} video (${videos.filter(v => v.is_active).length} aktif)`
                  : `Total: ${videos.length} videos (${videos.filter(v => v.is_active).length} active)`}
              </p>
            </Card>
          </TabsContent>

          {/* Channels Tab */}
          <TabsContent value="channels">
            <AdminChannelManager language={language} userId={user?.uid || ''} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminVideoManager;
