import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Video, Clock, Users, TrendingUp, 
  BookOpen, CheckCircle2, XCircle, Clock3, Edit2, Trash2,
  Eye, DollarSign, Calendar, BarChart3, Heart, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCreatorProfile, CreatorVideo } from '@/hooks/useCreatorProfile';
import { useCreatorStatus } from '@/hooks/useCreatorStatus';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

const CATEGORY_OPTIONS = [
  { value: 'speech', en: 'Speech & Language', bm: 'Pertuturan' },
  { value: 'sensory', en: 'Sensory & Calm', bm: 'Deria' },
  { value: 'school', en: 'School', bm: 'Sekolah' },
  { value: 'music', en: 'Music', bm: 'Muzik' },
  { value: 'social', en: 'Social Skills', bm: 'Sosial' },
  { value: 'daily_skills', en: 'Daily Skills', bm: 'Kemahiran Harian' },
];

const STATUS_CONFIG = {
  pending: { 
    icon: Clock3, 
    color: 'bg-amber-100 text-amber-700',
    en: 'Pending Review',
    bm: 'Menunggu Semakan'
  },
  approved: { 
    icon: CheckCircle2, 
    color: 'bg-green-100 text-green-700',
    en: 'Approved',
    bm: 'Diluluskan'
  },
  rejected: { 
    icon: XCircle, 
    color: 'bg-red-100 text-red-700',
    en: 'Rejected',
    bm: 'Ditolak'
  },
};

const CreatorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { 
    profile, videos, earnings, payouts, loading, isCreator,
    addVideo, updateVideo, deleteVideo, getImpactSummary, refresh
  } = useCreatorProfile();
  const { isApprovedCreator, creatorDoc, loading: creatorStatusLoading } = useCreatorStatus();
  const { toast } = useToast();

  const [showAddVideoDialog, setShowAddVideoDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [autoCreating, setAutoCreating] = useState(false);

  // Form state for new video
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoTitleBm, setNewVideoTitleBm] = useState('');
  const [newVideoCategory, setNewVideoCategory] = useState('speech');
  const [newVideoDescription, setNewVideoDescription] = useState('');
  const [newVideoLearningGoal, setNewVideoLearningGoal] = useState('');
  const [newVideoAgeMin, setNewVideoAgeMin] = useState(2);
  const [newVideoAgeMax, setNewVideoAgeMax] = useState(12);

  // Auto-create Supabase creator_profiles row if Firestore says approved but no Supabase profile exists
  useEffect(() => {
    const autoCreateProfile = async () => {
      if (
        isApprovedCreator &&
        !loading &&
        !creatorStatusLoading &&
        !profile &&
        !autoCreating &&
        creatorDoc?.userId
      ) {
        setAutoCreating(true);
        try {
          const { error } = await supabase.from('creator_profiles').insert({
            user_id: creatorDoc.userId,
            display_name: 'Creator',
            category: [],
            is_active: true,
          });
          if (!error) {
            // Refetch the profile after creation
            refresh?.();
          } else {
            console.error('Auto-create creator profile failed:', error);
          }
        } catch (err) {
          console.error('Auto-create creator profile error:', err);
        } finally {
          setAutoCreating(false);
        }
      }
    };
    autoCreateProfile();
  }, [isApprovedCreator, loading, creatorStatusLoading, profile, autoCreating, creatorDoc?.userId, refresh]);

  const impactSummary = getImpactSummary();

  if (loading || creatorStatusLoading || autoCreating) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Route guard already ensures only approved creators reach here.
  // If Supabase profile still doesn't exist after auto-create attempt, show loading.
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleAddVideo = async () => {
    if (!newVideoUrl.trim() || !newVideoTitle.trim()) {
      toast({
        title: language === 'bm' ? 'Maklumat diperlukan' : 'Information required',
        description: language === 'bm' ? 'Sila isi URL dan tajuk video' : 'Please fill in URL and title',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      await addVideo({
        youtube_url: newVideoUrl.trim(),
        title: newVideoTitle.trim(),
        title_bm: newVideoTitleBm.trim() || undefined,
        description: newVideoDescription.trim() || undefined,
        category: newVideoCategory,
        age_range_min: newVideoAgeMin,
        age_range_max: newVideoAgeMax,
        learning_goal: newVideoLearningGoal.trim() || undefined,
      });
      
      toast({
        title: language === 'bm' ? 'Video ditambah!' : 'Video added!',
        description: language === 'bm' 
          ? 'Video anda akan disemak sebelum diterbitkan'
          : 'Your video will be reviewed before publishing',
      });
      
      // Reset form
      setNewVideoUrl('');
      setNewVideoTitle('');
      setNewVideoTitleBm('');
      setNewVideoDescription('');
      setNewVideoLearningGoal('');
      setNewVideoCategory('speech');
      setShowAddVideoDialog(false);
    } catch (err) {
      console.error('Error adding video:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'URL YouTube tidak sah' : 'Invalid YouTube URL',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    try {
      await deleteVideo(videoId);
      toast({ title: language === 'bm' ? 'Video dipadam' : 'Video deleted' });
    } catch {
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const handlePreview = (videoId: string) => {
    setPreviewVideoId(videoId);
    setShowPreviewDialog(true);
  };

  const formatCurrency = (cents: number): string => {
    return `RM ${(cents / 100).toFixed(2)}`;
  };

  const formatFamilyRange = (count: number): string => {
    if (count === 0) return '0';
    if (count < 10) return '<10';
    if (count < 50) return '10-50';
    if (count < 100) return '50-100';
    return '100+';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pastel-cream to-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-pastel-cream/80 backdrop-blur-sm border-b border-border/30 px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                {language === 'bm' ? 'Papan Pemuka Pencipta' : 'Creator Dashboard'}
              </h1>
              <p className="text-sm text-muted-foreground">{profile?.display_name}</p>
            </div>
          </div>
          <Button onClick={() => setShowAddVideoDialog(true)} className="rounded-xl">
            <Plus className="w-4 h-4 mr-1" />
            {language === 'bm' ? 'Tambah Video' : 'Add Video'}
          </Button>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Impact Summary */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-mint to-white">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {impactSummary.totalMinutes.toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Minit ditonton' : 'Minutes watched'}
            </p>
          </Card>

          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-lavender to-white">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {formatFamilyRange(impactSummary.totalFamilies)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Keluarga dicapai' : 'Families reached'}
            </p>
          </Card>

          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-sky to-white">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
                <Video className="w-5 h-5 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {impactSummary.approvedVideos}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Video aktif' : 'Active videos'}
            </p>
          </Card>

          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-peach to-white">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground">
                {formatCurrency(impactSummary.currentMonthEarningsCents)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {language === 'bm' ? 'Bulan ini' : 'This month'}
            </p>
          </Card>
        </div>

        {/* Impact Message */}
        {impactSummary.totalMinutes > 0 && (
          <Card className="p-4 rounded-2xl bg-primary/5 border-primary/20">
            <div className="flex items-start gap-3">
              <Heart className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-foreground">
                {language === 'bm' 
                  ? `Kandungan anda telah membantu kanak-kanak berlatih selama ${impactSummary.totalMinutes.toLocaleString()} minit minggu ini. Terima kasih kerana memberi impak!`
                  : `Your content helped children practice for ${impactSummary.totalMinutes.toLocaleString()} minutes this week. Thank you for making an impact!`}
              </p>
            </div>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="videos" className="w-full">
          <TabsList className="w-full grid grid-cols-3 rounded-2xl">
            <TabsTrigger value="videos" className="rounded-xl">
              {language === 'bm' ? 'Video' : 'Videos'}
            </TabsTrigger>
            <TabsTrigger value="earnings" className="rounded-xl">
              {language === 'bm' ? 'Pendapatan' : 'Earnings'}
            </TabsTrigger>
            <TabsTrigger value="insights" className="rounded-xl">
              {language === 'bm' ? 'Wawasan' : 'Insights'}
            </TabsTrigger>
          </TabsList>

          {/* Videos Tab */}
          <TabsContent value="videos" className="mt-4 space-y-3">
            {videos.length === 0 ? (
              <Card className="p-8 rounded-2xl text-center">
                <Video className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">
                  {language === 'bm' 
                    ? 'Belum ada video. Tambah video pertama anda!'
                    : 'No videos yet. Add your first video!'}
                </p>
                <Button onClick={() => setShowAddVideoDialog(true)} className="rounded-xl">
                  <Plus className="w-4 h-4 mr-1" />
                  {language === 'bm' ? 'Tambah Video' : 'Add Video'}
                </Button>
              </Card>
            ) : (
              videos.map((video) => (
                <VideoCard 
                  key={video.id} 
                  video={video} 
                  language={language}
                  onPreview={handlePreview}
                  onDelete={handleDeleteVideo}
                />
              ))
            )}
          </TabsContent>

          {/* Earnings Tab */}
          <TabsContent value="earnings" className="mt-4 space-y-3">
            {earnings.length === 0 ? (
              <Card className="p-8 rounded-2xl text-center">
                <BarChart3 className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {language === 'bm' 
                    ? 'Belum ada data pendapatan. Tambah video untuk mula menjana!'
                    : 'No earnings data yet. Add videos to start earning!'}
                </p>
              </Card>
            ) : (
              earnings.map((earning) => (
                <Card key={earning.id} className="p-4 rounded-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium text-foreground">
                        {new Date(earning.period_start).toLocaleDateString(language === 'bm' ? 'ms-MY' : 'en-US', { month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <Badge className={cn(
                      "rounded-full",
                      earning.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    )}>
                      {earning.status === 'paid' 
                        ? (language === 'bm' ? 'Dibayar' : 'Paid')
                        : (language === 'bm' ? 'Belum selesai' : 'Pending')}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">{language === 'bm' ? 'Minit' : 'Minutes'}</p>
                      <p className="font-semibold">{earning.total_watch_minutes.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">{language === 'bm' ? 'Keluarga' : 'Families'}</p>
                      <p className="font-semibold">{earning.unique_families}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">{language === 'bm' ? 'Pendapatan' : 'Earnings'}</p>
                      <p className="font-semibold text-primary">{formatCurrency(earning.calculated_earnings_cents)}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="mt-4 space-y-3">
            <Card className="p-5 rounded-2xl">
              <h3 className="font-bold text-foreground mb-4">
                {language === 'bm' ? 'Ringkasan Impak' : 'Impact Summary'}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {language === 'bm' ? 'Jumlah video' : 'Total videos'}
                  </span>
                  <span className="font-semibold">{impactSummary.totalVideos}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {language === 'bm' ? 'Menunggu semakan' : 'Pending review'}
                  </span>
                  <span className="font-semibold text-amber-600">{impactSummary.pendingVideos}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {language === 'bm' ? 'Diluluskan' : 'Approved'}
                  </span>
                  <span className="font-semibold text-green-600">{impactSummary.approvedVideos}</span>
                </div>
                {impactSummary.rejectedVideos > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      {language === 'bm' ? 'Ditolak' : 'Rejected'}
                    </span>
                    <span className="font-semibold text-red-600">{impactSummary.rejectedVideos}</span>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-5 rounded-2xl bg-pastel-mint/30">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground mb-1">
                    {language === 'bm' ? 'Petua untuk lebih impak' : 'Tips for more impact'}
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• {language === 'bm' ? 'Video 3-10 minit paling efektif' : '3-10 minute videos work best'}</li>
                    <li>• {language === 'bm' ? 'Tajuk jelas dan deskriptif' : 'Clear, descriptive titles'}</li>
                    <li>• {language === 'bm' ? 'Sasaran umur spesifik' : 'Specific age targeting'}</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Add Video Dialog */}
      <Dialog open={showAddVideoDialog} onOpenChange={setShowAddVideoDialog}>
        <DialogContent className="max-w-md rounded-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {language === 'bm' ? 'Tambah Video Baru' : 'Add New Video'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'bm' ? 'URL YouTube *' : 'YouTube URL *'}
              </label>
              <Input
                value={newVideoUrl}
                onChange={(e) => setNewVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'bm' ? 'Tajuk (English) *' : 'Title (English) *'}
              </label>
              <Input
                value={newVideoTitle}
                onChange={(e) => setNewVideoTitle(e.target.value)}
                placeholder={language === 'bm' ? 'Tajuk dalam Bahasa Inggeris' : 'Title in English'}
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'bm' ? 'Tajuk (BM)' : 'Title (Malay)'}
              </label>
              <Input
                value={newVideoTitleBm}
                onChange={(e) => setNewVideoTitleBm(e.target.value)}
                placeholder={language === 'bm' ? 'Tajuk dalam Bahasa Melayu' : 'Title in Malay'}
                className="rounded-xl"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'bm' ? 'Kategori *' : 'Category *'}
              </label>
              <Select value={newVideoCategory} onValueChange={setNewVideoCategory}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {language === 'bm' ? cat.bm : cat.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-2">
                  {language === 'bm' ? 'Umur Min' : 'Min Age'}
                </label>
                <Select value={String(newVideoAgeMin)} onValueChange={(v) => setNewVideoAgeMin(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[2,3,4,5,6,7,8].map(age => (
                      <SelectItem key={age} value={String(age)}>{age} {language === 'bm' ? 'tahun' : 'years'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  {language === 'bm' ? 'Umur Maks' : 'Max Age'}
                </label>
                <Select value={String(newVideoAgeMax)} onValueChange={(v) => setNewVideoAgeMax(Number(v))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[6,7,8,9,10,11,12].map(age => (
                      <SelectItem key={age} value={String(age)}>{age} {language === 'bm' ? 'tahun' : 'years'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'bm' ? 'Matlamat Pembelajaran' : 'Learning Goal'}
              </label>
              <Textarea
                value={newVideoLearningGoal}
                onChange={(e) => setNewVideoLearningGoal(e.target.value)}
                placeholder={language === 'bm' 
                  ? 'Apa yang akan anak pelajari dari video ini?'
                  : 'What will children learn from this video?'}
                className="rounded-xl"
                maxLength={200}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'bm' ? 'Penerangan' : 'Description'}
              </label>
              <Textarea
                value={newVideoDescription}
                onChange={(e) => setNewVideoDescription(e.target.value)}
                placeholder={language === 'bm' ? 'Penerangan video...' : 'Video description...'}
                className="rounded-xl"
                maxLength={300}
              />
            </div>

            <Button 
              onClick={handleAddVideo} 
              disabled={submitting || !newVideoUrl || !newVideoTitle}
              className="w-full rounded-xl"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              {language === 'bm' ? 'Tambah untuk Semakan' : 'Submit for Review'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Video Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-2xl rounded-3xl p-0 overflow-hidden">
          {previewVideoId && (
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${previewVideoId}?rel=0&modestbranding=1`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Video Card Component
interface VideoCardProps {
  video: CreatorVideo;
  language: 'en' | 'bm';
  onPreview: (youtubeId: string) => void;
  onDelete: (id: string) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, language, onPreview, onDelete }) => {
  const statusConfig = STATUS_CONFIG[video.moderation_status];
  const StatusIcon = statusConfig.icon;

  return (
    <Card className="p-4 rounded-2xl">
      <div className="flex gap-4">
        {/* Thumbnail */}
        <div 
          className="relative w-28 h-20 rounded-xl overflow-hidden bg-muted shrink-0 cursor-pointer"
          onClick={() => onPreview(video.youtube_video_id)}
        >
          {video.thumbnail_url ? (
            <img 
              src={video.thumbnail_url} 
              alt="" 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
            <Eye className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground text-sm line-clamp-2">
              {language === 'bm' && video.title_bm ? video.title_bm : video.title}
            </h3>
            <Badge className={cn("shrink-0 rounded-full text-xs", statusConfig.color)}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {language === 'bm' ? statusConfig.bm : statusConfig.en}
            </Badge>
          </div>
          
          <p className="text-xs text-muted-foreground mt-1">
            {language === 'bm' 
              ? `Umur ${video.age_range_min}-${video.age_range_max} tahun`
              : `Ages ${video.age_range_min}-${video.age_range_max}`}
          </p>

          {video.moderation_status === 'approved' && (
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {video.total_watch_minutes} min
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {video.total_completions}
              </span>
            </div>
          )}

          {video.moderation_status === 'rejected' && video.moderation_notes && (
            <p className="text-xs text-red-600 mt-1 line-clamp-1">
              {video.moderation_notes}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      {video.moderation_status !== 'approved' && (
        <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-border/50">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-destructive hover:text-destructive rounded-xl"
            onClick={() => onDelete(video.id)}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            {language === 'bm' ? 'Padam' : 'Delete'}
          </Button>
        </div>
      )}
    </Card>
  );
};

export default CreatorDashboard;