import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface CreatorProfile {
  id: string;
  user_id: string;
  display_name: string;
  bio: string | null;
  category: string[];
  identity_verified: boolean;
  guidelines_accepted_at: string | null;
  is_active: boolean;
  school_name: string | null;
  school_verified: boolean;
  total_minutes_watched: number;
  total_families_reached: number;
  created_at: string;
  updated_at: string;
}

export interface CreatorVideo {
  id: string;
  creator_id: string;
  youtube_video_id: string;
  title: string;
  title_bm: string | null;
  description: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  category: string;
  age_range_min: number;
  age_range_max: number;
  learning_goal: string | null;
  learning_goal_bm: string | null;
  moderation_status: 'pending' | 'approved' | 'rejected';
  moderation_notes: string | null;
  is_active: boolean;
  total_watch_minutes: number;
  total_completions: number;
  min_tier: string;
  orientation: 'portrait' | 'landscape';
  aspect_ratio: '9:16' | '16:9';
  created_at: string;
  updated_at: string;
}

export interface CreatorEarnings {
  id: string;
  creator_id: string;
  period_start: string;
  period_end: string;
  total_watch_minutes: number;
  total_completions: number;
  unique_families: number;
  calculated_earnings_cents: number;
  status: 'pending' | 'approved' | 'paid';
}

export interface CreatorPayout {
  id: string;
  creator_id: string;
  amount_cents: number;
  currency: string;
  payout_method: string;
  payout_reference: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  processed_at: string | null;
  created_at: string;
}

const CREATOR_CATEGORIES = [
  'speech',
  'sensory',
  'school',
  'music',
  'social',
  'daily_skills',
  'custom',
] as const;

export const useCreatorProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [videos, setVideos] = useState<CreatorVideo[]>([]);
  const [earnings, setEarnings] = useState<CreatorEarnings[]>([]);
  const [payouts, setPayouts] = useState<CreatorPayout[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreator, setIsCreator] = useState(false);

  // Fetch creator profile
  const fetchProfile = useCallback(async () => {
    if (!user?.uid) {
      setProfile(null);
      setIsCreator(false);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('creator_profiles')
        .select('*')
        .eq('user_id', user.uid)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile(data as CreatorProfile);
        setIsCreator(true);
      } else {
        setProfile(null);
        setIsCreator(false);
      }
    } catch (err) {
      console.error('Error fetching creator profile:', err);
      setProfile(null);
      setIsCreator(false);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  // Fetch creator videos
  const fetchVideos = useCallback(async () => {
    if (!profile?.id) {
      setVideos([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('creator_videos')
        .select('*')
        .eq('creator_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos((data || []) as CreatorVideo[]);
    } catch (err) {
      console.error('Error fetching creator videos:', err);
      setVideos([]);
    }
  }, [profile?.id]);

  // Fetch earnings
  const fetchEarnings = useCallback(async () => {
    if (!profile?.id) {
      setEarnings([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('creator_earnings')
        .select('*')
        .eq('creator_id', profile.id)
        .order('period_start', { ascending: false })
        .limit(12);

      if (error) throw error;
      setEarnings((data || []) as CreatorEarnings[]);
    } catch (err) {
      console.error('Error fetching earnings:', err);
      setEarnings([]);
    }
  }, [profile?.id]);

  // Fetch payouts
  const fetchPayouts = useCallback(async () => {
    if (!profile?.id) {
      setPayouts([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('creator_payouts')
        .select('*')
        .eq('creator_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(12);

      if (error) throw error;
      setPayouts((data || []) as CreatorPayout[]);
    } catch (err) {
      console.error('Error fetching payouts:', err);
      setPayouts([]);
    }
  }, [profile?.id]);

  // Create creator profile (onboarding)
  const createProfile = async (data: {
    display_name: string;
    bio?: string;
    category: string[];
    school_name?: string;
    is_school: boolean;
  }) => {
    if (!user?.uid) throw new Error('Not authenticated');

    const { data: newProfile, error } = await supabase
      .from('creator_profiles')
      .insert({
        user_id: user.uid,
        display_name: data.display_name,
        bio: data.bio || null,
        category: data.category,
        school_name: data.is_school ? data.school_name : null,
        guidelines_accepted_at: new Date().toISOString(),
        is_active: false, // Must be approved by admin
        identity_verified: false,
      })
      .select()
      .single();

    if (error) throw error;
    setProfile(newProfile as CreatorProfile);
    setIsCreator(true);
    return newProfile;
  };

  // Update creator profile
  const updateProfile = async (data: Partial<CreatorProfile>) => {
    if (!profile?.id) throw new Error('No creator profile');

    const { error } = await supabase
      .from('creator_profiles')
      .update(data)
      .eq('id', profile.id);

    if (error) throw error;
    await fetchProfile();
  };

  // Add video
  const addVideo = async (data: {
    youtube_url: string;
    title: string;
    title_bm?: string;
    description?: string;
    category: string;
    age_range_min: number;
    age_range_max: number;
    learning_goal?: string;
    learning_goal_bm?: string;
    orientation?: 'portrait' | 'landscape';
    aspect_ratio?: '9:16' | '16:9';
  }) => {
    if (!profile?.id) throw new Error('No creator profile');

    // Extract YouTube video ID
    const videoId = extractYouTubeId(data.youtube_url);
    if (!videoId) throw new Error('Invalid YouTube URL');

    // Get thumbnail
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

    const { data: newVideo, error } = await supabase
      .from('creator_videos')
      .insert({
        creator_id: profile.id,
        youtube_video_id: videoId,
        title: data.title,
        title_bm: data.title_bm || null,
        description: data.description || null,
        thumbnail_url: thumbnailUrl,
        category: data.category,
        age_range_min: data.age_range_min,
        age_range_max: data.age_range_max,
        learning_goal: data.learning_goal || null,
        learning_goal_bm: data.learning_goal_bm || null,
        orientation: data.orientation || 'landscape',
        aspect_ratio: data.aspect_ratio || '16:9',
        moderation_status: 'pending',
        is_active: false,
        min_tier: 'expert',
      })
      .select()
      .single();

    if (error) throw error;
    setVideos(prev => [newVideo as CreatorVideo, ...prev]);
    return newVideo;
  };

  // Update video
  const updateVideo = async (videoId: string, data: Partial<CreatorVideo>) => {
    const { error } = await supabase
      .from('creator_videos')
      .update(data)
      .eq('id', videoId);

    if (error) throw error;
    await fetchVideos();
  };

  // Delete video
  const deleteVideo = async (videoId: string) => {
    const { error } = await supabase
      .from('creator_videos')
      .delete()
      .eq('id', videoId);

    if (error) throw error;
    setVideos(prev => prev.filter(v => v.id !== videoId));
  };

  // Helper: Extract YouTube ID from URL
  const extractYouTubeId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  // Get impact summary for dashboard
  const getImpactSummary = () => {
    const totalMinutes = profile?.total_minutes_watched || 0;
    const totalFamilies = profile?.total_families_reached || 0;
    
    // Current month earnings
    const currentEarnings = earnings.find(e => {
      const now = new Date();
      const start = new Date(e.period_start);
      return start.getMonth() === now.getMonth() && start.getFullYear() === now.getFullYear();
    });

    // Videos by status
    const pendingVideos = videos.filter(v => v.moderation_status === 'pending').length;
    const approvedVideos = videos.filter(v => v.moderation_status === 'approved').length;
    const rejectedVideos = videos.filter(v => v.moderation_status === 'rejected').length;

    return {
      totalMinutes,
      totalFamilies,
      currentMonthEarningsCents: currentEarnings?.calculated_earnings_cents || 0,
      pendingVideos,
      approvedVideos,
      rejectedVideos,
      totalVideos: videos.length,
    };
  };

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (profile?.id) {
      fetchVideos();
      fetchEarnings();
      fetchPayouts();
    }
  }, [profile?.id, fetchVideos, fetchEarnings, fetchPayouts]);

  return {
    profile,
    videos,
    earnings,
    payouts,
    loading,
    isCreator,
    createProfile,
    updateProfile,
    addVideo,
    updateVideo,
    deleteVideo,
    getImpactSummary,
    refresh: fetchProfile,
    categories: CREATOR_CATEGORIES,
  };
};
