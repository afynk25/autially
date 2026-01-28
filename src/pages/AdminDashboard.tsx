import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Users, Video, Shield, Search, Loader2, Save, 
  CheckCircle2, XCircle, Clock3, AlertTriangle, RefreshCw, UserPlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { 
  collection, getDocs, doc, updateDoc, query, orderBy, limit, 
  where, serverTimestamp
} from 'firebase/firestore';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import CreatorApplicationsManager from '@/components/admin/CreatorApplicationsManager';
import { useCreatorApplications } from '@/hooks/useCreatorApplications';

type UserRole = 'free' | 'expert' | 'expert_plus' | 'creator' | 'admin';

interface FirestoreUser {
  uid: string;
  displayName?: string;
  email?: string;
  role?: UserRole;
  subscription?: string;
  subscriptionEndDate?: { toDate: () => Date } | null;
  createdAt?: { toDate: () => Date };
}

interface CreatorVideoForReview {
  id: string;
  title: string;
  youtube_video_id: string;
  category: string;
  moderation_status: string;
  created_at: string;
  creator_name?: string;
}

interface CustomVideoForReview {
  id: string;
  title: string;
  youtube_video_id: string;
  category: string;
  is_approved: boolean;
  created_at: string;
  added_by: string;
}

const ROLE_OPTIONS: { value: UserRole; label: { en: string; bm: string } }[] = [
  { value: 'free', label: { en: 'Free', bm: 'Percuma' } },
  { value: 'expert', label: { en: 'Expert', bm: 'Expert' } },
  { value: 'expert_plus', label: { en: 'Expert Plus', bm: 'Expert Plus' } },
  { value: 'creator', label: { en: 'Creator', bm: 'Pencipta' } },
  { value: 'admin', label: { en: 'Admin', bm: 'Admin' } },
];

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { toast } = useToast();

  // Users state
  const [users, setUsers] = useState<FirestoreUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [pendingRoleChanges, setPendingRoleChanges] = useState<Record<string, UserRole>>({});
  const [savingUsers, setSavingUsers] = useState<Set<string>>(new Set());

  // Videos state
  const [creatorVideos, setCreatorVideos] = useState<CreatorVideoForReview[]>([]);
  const [customVideos, setCustomVideos] = useState<CustomVideoForReview[]>([]);
  const [videosLoading, setVideosLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCreators: 0,
    totalVideos: 0,
    pendingApplications: 0,
  });

  // Creator applications
  const { allApplications, loadAllApplications } = useCreatorApplications();

  // Load users from Firestore profiles collection
  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const profilesRef = collection(db, 'profiles');
      const q = query(profilesRef, orderBy('createdAt', 'desc'), limit(200));
      const snapshot = await getDocs(q);

      const loadedUsers: FirestoreUser[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        loadedUsers.push({
          uid: docSnap.id,
          displayName: data.parent?.name || '',
          email: data.parent?.email || '',
          role: data.role || 'free',
          subscription: data.subscription || 'free',
          subscriptionEndDate: data.subscriptionEndDate,
          createdAt: data.createdAt,
        });
      });

      setUsers(loadedUsers);
      setStats(prev => ({
        ...prev,
        totalUsers: loadedUsers.length,
        totalCreators: loadedUsers.filter(u => u.role === 'creator').length,
      }));
    } catch (err) {
      console.error('Error loading users:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal memuatkan pengguna' : 'Failed to load users',
        variant: 'destructive',
      });
    } finally {
      setUsersLoading(false);
    }
  }, [language, toast]);

  // Load videos for moderation from Supabase
  const loadVideos = useCallback(async () => {
    setVideosLoading(true);
    try {
      // Load creator videos
      const { data: cvData, error: cvError } = await supabase
        .from('creator_videos')
        .select(`
          id, title, youtube_video_id, category, moderation_status, created_at,
          creator_profiles (display_name)
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      if (cvError) throw cvError;

      const formattedCreatorVideos: CreatorVideoForReview[] = (cvData || []).map((v: any) => ({
        id: v.id,
        title: v.title,
        youtube_video_id: v.youtube_video_id,
        category: v.category,
        moderation_status: v.moderation_status,
        created_at: v.created_at,
        creator_name: v.creator_profiles?.display_name,
      }));

      setCreatorVideos(formattedCreatorVideos);

      // Load custom videos
      const { data: customData, error: customError } = await supabase
        .from('custom_videos')
        .select('id, title, youtube_video_id, category, is_approved, created_at, added_by')
        .order('created_at', { ascending: false })
        .limit(100);

      if (customError) throw customError;
      setCustomVideos(customData || []);

      setStats(prev => ({
        ...prev,
        totalVideos: (cvData?.length || 0) + (customData?.length || 0),
      }));
    } catch (err) {
      console.error('Error loading videos:', err);
    } finally {
      setVideosLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
    loadVideos();
    loadAllApplications();
  }, [loadUsers, loadVideos, loadAllApplications]);

  // Update stats when applications load
  useEffect(() => {
    const pendingCount = allApplications.filter((a) => a.status === 'pending').length;
    setStats((prev) => ({ ...prev, pendingApplications: pendingCount }));
  }, [allApplications]);

  // Handle role change (local state)
  const handleRoleChange = (uid: string, newRole: UserRole) => {
    setPendingRoleChanges(prev => ({ ...prev, [uid]: newRole }));
  };

  const saveRoleChange = async (uid: string) => {
    const newRole = pendingRoleChanges[uid];
    if (!newRole) return;

    setSavingUsers(prev => new Set(prev).add(uid));
    try {
      const docRef = doc(db, 'profiles', uid);
      await updateDoc(docRef, {
        role: newRole,
        updatedAt: serverTimestamp(),
      });

      // Update local state
      setUsers(prev => prev.map(u => 
        u.uid === uid ? { ...u, role: newRole } : u
      ));
      setPendingRoleChanges(prev => {
        const next = { ...prev };
        delete next[uid];
        return next;
      });

      toast({
        title: language === 'bm' ? 'Peranan dikemaskini' : 'Role updated',
        description: `${uid.slice(0, 8)}... → ${newRole}`,
      });
    } catch (err) {
      console.error('Error saving role:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        description: language === 'bm' ? 'Gagal menyimpan peranan' : 'Failed to save role',
        variant: 'destructive',
      });
    } finally {
      setSavingUsers(prev => {
        const next = new Set(prev);
        next.delete(uid);
        return next;
      });
    }
  };

  // Moderate creator video
  const moderateCreatorVideo = async (videoId: string, status: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('creator_videos')
        .update({ 
          moderation_status: status, 
          is_active: status === 'approved',
          moderated_at: new Date().toISOString(),
        })
        .eq('id', videoId);

      if (error) throw error;

      setCreatorVideos(prev => prev.map(v => 
        v.id === videoId ? { ...v, moderation_status: status } : v
      ));

      toast({
        title: status === 'approved' 
          ? (language === 'bm' ? 'Video diluluskan' : 'Video approved')
          : (language === 'bm' ? 'Video ditolak' : 'Video rejected'),
      });
    } catch (err) {
      console.error('Error moderating video:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  // Moderate custom video
  const moderateCustomVideo = async (videoId: string, approved: boolean) => {
    try {
      const { error } = await supabase
        .from('custom_videos')
        .update({ is_approved: approved })
        .eq('id', videoId);

      if (error) throw error;

      setCustomVideos(prev => prev.map(v => 
        v.id === videoId ? { ...v, is_approved: approved } : v
      ));

      toast({
        title: approved 
          ? (language === 'bm' ? 'Video diluluskan' : 'Video approved')
          : (language === 'bm' ? 'Video ditolak' : 'Video rejected'),
      });
    } catch (err) {
      console.error('Error moderating custom video:', err);
      toast({
        title: language === 'bm' ? 'Ralat' : 'Error',
        variant: 'destructive',
      });
    }
  };

  // Filtered users
  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.uid.toLowerCase().includes(userSearch.toLowerCase())
  );

  const pendingCreatorVideos = creatorVideos.filter(v => v.moderation_status === 'pending');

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
                {language === 'bm' ? 'Panel Admin' : 'Admin Panel'}
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Shield className="w-3 h-3" />
                {language === 'bm' ? 'Pengurusan Sistem' : 'System Management'}
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => { loadUsers(); loadVideos(); }}
            className="rounded-xl"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-mint to-white">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-xl font-bold text-foreground">{stats.totalUsers}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Pengguna' : 'Users'}
            </p>
          </Card>

          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-lavender to-white">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-xl font-bold text-foreground">{stats.totalCreators}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Pencipta' : 'Creators'}
            </p>
          </Card>

          <Card className="p-4 rounded-2xl bg-gradient-to-br from-pastel-peach to-white">
            <div className="flex items-center gap-2 mb-1">
              <Video className="w-4 h-4 text-primary" />
              <span className="text-xl font-bold text-foreground">{stats.totalVideos}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'bm' ? 'Video' : 'Videos'}
            </p>
          </Card>
        </div>

        {/* Pending moderation alert */}
        {pendingCreatorVideos.length > 0 && (
          <Card className="p-4 rounded-2xl bg-amber-50 border-amber-200">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <div>
                <p className="font-semibold text-amber-800">
                  {pendingCreatorVideos.length} {language === 'bm' ? 'video menunggu semakan' : 'videos pending review'}
                </p>
                <p className="text-sm text-amber-600">
                  {language === 'bm' ? 'Sila semak tab Video' : 'Please check Videos tab'}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="w-full grid grid-cols-3 rounded-2xl">
            <TabsTrigger value="applications" className="rounded-xl relative">
              <UserPlus className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">{language === 'bm' ? 'Permohonan' : 'Applications'}</span>
              {stats.pendingApplications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                  {stats.pendingApplications}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" className="rounded-xl">
              <Users className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">{language === 'bm' ? 'Pengguna' : 'Users'}</span>
            </TabsTrigger>
            <TabsTrigger value="videos" className="rounded-xl">
              <Video className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">{language === 'bm' ? 'Video' : 'Videos'}</span>
            </TabsTrigger>
          </TabsList>

          {/* Applications Tab */}
          <TabsContent value="applications" className="mt-4">
            <CreatorApplicationsManager />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={language === 'bm' ? 'Cari nama, emel...' : 'Search name, email...'}
                className="pl-10 rounded-xl"
              />
            </div>

            {/* Users Table */}
            {usersLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <Card className="p-8 rounded-2xl text-center">
                <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {language === 'bm' ? 'Tiada pengguna ditemui' : 'No users found'}
                </p>
              </Card>
            ) : (
              <Card className="rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === 'bm' ? 'Nama' : 'Name'}</TableHead>
                        <TableHead>{language === 'bm' ? 'Emel' : 'Email'}</TableHead>
                        <TableHead>{language === 'bm' ? 'Peranan' : 'Role'}</TableHead>
                        <TableHead>{language === 'bm' ? 'Langganan' : 'Subscription'}</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => {
                        const currentRole = pendingRoleChanges[user.uid] || user.role || 'free';
                        const hasChange = !!pendingRoleChanges[user.uid];
                        const isSaving = savingUsers.has(user.uid);

                        return (
                          <TableRow key={user.uid}>
                            <TableCell className="font-medium">
                              {user.displayName || '-'}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {user.email || user.uid.slice(0, 12) + '...'}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={currentRole}
                                onValueChange={(val) => handleRoleChange(user.uid, val as UserRole)}
                              >
                                <SelectTrigger className={cn(
                                  "w-[120px] rounded-lg",
                                  hasChange && "border-primary"
                                )}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-background z-50">
                                  {ROLE_OPTIONS.map(opt => (
                                    <SelectItem key={opt.value} value={opt.value}>
                                      {opt.label[language]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="rounded-full text-xs">
                                {user.subscription || 'free'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {hasChange && (
                                <Button
                                  size="sm"
                                  onClick={() => saveRoleChange(user.uid)}
                                  disabled={isSaving}
                                  className="rounded-lg"
                                >
                                  {isSaving ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Save className="w-3 h-3" />
                                  )}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Videos Tab */}
          <TabsContent value="videos" className="mt-4 space-y-4">
            {videosLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {/* Creator Videos Section */}
                <div>
                  <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    {language === 'bm' ? 'Video Pencipta' : 'Creator Videos'}
                    <Badge variant="outline" className="rounded-full">
                      {creatorVideos.length}
                    </Badge>
                  </h3>

                  {creatorVideos.length === 0 ? (
                    <Card className="p-6 rounded-2xl text-center text-muted-foreground">
                      {language === 'bm' ? 'Tiada video pencipta' : 'No creator videos'}
                    </Card>
                  ) : (
                    <div className="space-y-2">
                      {creatorVideos.slice(0, 20).map((video) => (
                        <Card key={video.id} className="p-4 rounded-2xl">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">{video.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {video.creator_name || 'Unknown'} • {video.category}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {video.moderation_status === 'pending' ? (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => moderateCreatorVideo(video.id, 'approved')}
                                    className="rounded-lg text-green-600 border-green-200 hover:bg-green-50"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => moderateCreatorVideo(video.id, 'rejected')}
                                    className="rounded-lg text-red-600 border-red-200 hover:bg-red-50"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </>
                              ) : (
                                <Badge className={cn(
                                  "rounded-full",
                                  video.moderation_status === 'approved' 
                                    ? 'bg-green-100 text-green-700' 
                                    : video.moderation_status === 'rejected'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-amber-100 text-amber-700'
                                )}>
                                  {video.moderation_status === 'approved' 
                                    ? (language === 'bm' ? 'Diluluskan' : 'Approved')
                                    : video.moderation_status === 'rejected'
                                      ? (language === 'bm' ? 'Ditolak' : 'Rejected')
                                      : (language === 'bm' ? 'Menunggu' : 'Pending')}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Custom Videos Section */}
                <div className="mt-6">
                  <h3 className="font-bold text-foreground mb-3 flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    {language === 'bm' ? 'Video Tersuai' : 'Custom Videos'}
                    <Badge variant="outline" className="rounded-full">
                      {customVideos.length}
                    </Badge>
                  </h3>

                  {customVideos.length === 0 ? (
                    <Card className="p-6 rounded-2xl text-center text-muted-foreground">
                      {language === 'bm' ? 'Tiada video tersuai' : 'No custom videos'}
                    </Card>
                  ) : (
                    <div className="space-y-2">
                      {customVideos.slice(0, 20).map((video) => (
                        <Card key={video.id} className="p-4 rounded-2xl">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">{video.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {video.category} • {video.added_by.slice(0, 8)}...
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => moderateCustomVideo(video.id, true)}
                                className={cn(
                                  "rounded-lg",
                                  video.is_approved && "bg-green-50 border-green-200"
                                )}
                              >
                                <CheckCircle2 className={cn(
                                  "w-4 h-4",
                                  video.is_approved ? "text-green-600" : "text-muted-foreground"
                                )} />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => moderateCustomVideo(video.id, false)}
                                className={cn(
                                  "rounded-lg",
                                  !video.is_approved && "bg-red-50 border-red-200"
                                )}
                              >
                                <XCircle className={cn(
                                  "w-4 h-4",
                                  !video.is_approved ? "text-red-600" : "text-muted-foreground"
                                )} />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
