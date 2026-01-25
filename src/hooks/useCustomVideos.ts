import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';

export interface CustomVideo {
  id: string;
  youtube_video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  category: string;
  tags: string[];
  added_by: string;
  added_by_role: string;
  child_id: string | null;
  class_id: string | null;
  is_approved: boolean;
  is_active: boolean;
  min_tier: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomVideoSettings {
  custom_mode_enabled: boolean;
  daily_time_limit_minutes: number;
}

const defaultSettings: CustomVideoSettings = {
  custom_mode_enabled: false,
  daily_time_limit_minutes: 30,
};

const CATEGORY_OPTIONS = [
  'speech',
  'daily_skills',
  'school',
  'music',
  'cartoon',
  'custom',
  'sensory_calm',
  'social_stories',
] as const;

export type CustomVideoCategory = typeof CATEGORY_OPTIONS[number];

export const useCustomVideos = () => {
  const { user } = useAuth();
  const { activeChildId } = useActiveChild();
  const { profile } = useFirestoreProfile();
  const [videos, setVideos] = useState<CustomVideo[]>([]);
  const [settings, setSettings] = useState<CustomVideoSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.uid;
  const childId = activeChildId;
  const subscriptionTier = profile.subscription || 'free';
  const hasAccess = subscriptionTier === 'expert' || subscriptionTier === 'expert_plus';
  const isExpertPlus = subscriptionTier === 'expert_plus';

  // Fetch custom videos
  const fetchVideos = useCallback(async () => {
    if (!userId) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('custom_videos')
        .select('*')
        .eq('added_by', userId)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      // Type assertion for the data
      const typedVideos = (data || []).map(video => ({
        ...video,
        tags: (video.tags as string[]) || [],
      })) as CustomVideo[];

      setVideos(typedVideos);
    } catch (err) {
      console.error('Error fetching custom videos:', err);
      setError('Failed to load custom videos');
    }
  }, [userId]);

  // Fetch settings
  const fetchSettings = useCallback(async () => {
    if (!userId || !childId) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('custom_video_settings')
        .select('*')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (data) {
        setSettings({
          custom_mode_enabled: data.custom_mode_enabled,
          daily_time_limit_minutes: data.daily_time_limit_minutes,
        });
      } else {
        setSettings(defaultSettings);
      }
    } catch (err) {
      console.error('Error fetching custom video settings:', err);
    }
  }, [userId, childId]);

  // Update settings
  const updateSettings = useCallback(async (updates: Partial<CustomVideoSettings>) => {
    if (!userId || !childId) return;

    const newSettings = { ...settings, ...updates };

    try {
      const { data: existing } = await supabase
        .from('custom_video_settings')
        .select('id')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (existing) {
        const { error: updateError } = await supabase
          .from('custom_video_settings')
          .update({
            ...newSettings,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('custom_video_settings')
          .insert({
            user_id: userId,
            child_id: childId,
            ...newSettings,
          });

        if (insertError) throw insertError;
      }

      setSettings(newSettings);
    } catch (err) {
      console.error('Error updating custom video settings:', err);
      throw err;
    }
  }, [userId, childId, settings]);

  // Extract YouTube video ID from URL
  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  // Add custom video
  const addVideo = useCallback(async (input: {
    url: string;
    title: string;
    title_bm?: string;
    category: CustomVideoCategory;
    tags?: string[];
    notes?: string;
    role?: 'parent' | 'teacher';
  }) => {
    if (!userId) throw new Error('Not authenticated');

    const videoId = extractVideoId(input.url);
    if (!videoId) throw new Error('Invalid YouTube URL');

    // Get thumbnail
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    const newVideo = {
      youtube_video_id: videoId,
      title: input.title.trim(),
      title_bm: input.title_bm?.trim() || null,
      thumbnail_url: thumbnailUrl,
      category: input.category,
      tags: input.tags || [],
      added_by: userId,
      added_by_role: input.role || 'parent',
      child_id: childId || null,
      min_tier: input.role === 'teacher' ? 'expert_plus' : 'expert',
      notes: input.notes?.trim() || null,
      is_approved: true,
      is_active: true,
    };

    try {
      const { data, error: insertError } = await supabase
        .from('custom_videos')
        .insert(newVideo)
        .select()
        .single();

      if (insertError) throw insertError;

      const typedVideo = {
        ...data,
        tags: (data.tags as string[]) || [],
      } as CustomVideo;

      setVideos(prev => [typedVideo, ...prev]);
      return typedVideo;
    } catch (err) {
      console.error('Error adding custom video:', err);
      throw err;
    }
  }, [userId, childId]);

  // Update custom video
  const updateVideo = useCallback(async (videoId: string, updates: Partial<{
    title: string;
    title_bm: string;
    category: CustomVideoCategory;
    tags: string[];
    is_active: boolean;
    notes: string;
  }>) => {
    try {
      const { error: updateError } = await supabase
        .from('custom_videos')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', videoId)
        .eq('added_by', userId);

      if (updateError) throw updateError;

      setVideos(prev => prev.map(v => 
        v.id === videoId ? { ...v, ...updates } : v
      ));
    } catch (err) {
      console.error('Error updating custom video:', err);
      throw err;
    }
  }, [userId]);

  // Delete custom video
  const deleteVideo = useCallback(async (videoId: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('custom_videos')
        .delete()
        .eq('id', videoId)
        .eq('added_by', userId);

      if (deleteError) throw deleteError;

      setVideos(prev => prev.filter(v => v.id !== videoId));
    } catch (err) {
      console.error('Error deleting custom video:', err);
      throw err;
    }
  }, [userId]);

  // Toggle video active state
  const toggleVideoActive = useCallback(async (videoId: string) => {
    const video = videos.find(v => v.id === videoId);
    if (!video) return;

    await updateVideo(videoId, { is_active: !video.is_active });
  }, [videos, updateVideo]);

  // Get videos for child (filtered by active and child_id)
  const getVideosForChild = useCallback(() => {
    return videos.filter(v => 
      v.is_active && 
      v.is_approved &&
      (v.child_id === null || v.child_id === childId)
    );
  }, [videos, childId]);

  // Get videos by category
  const getVideosByCategory = useCallback((category: string) => {
    return videos.filter(v => 
      v.is_active && 
      v.is_approved &&
      v.category === category &&
      (v.child_id === null || v.child_id === childId)
    );
  }, [videos, childId]);

  // Initial fetch
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchVideos(), fetchSettings()]);
      setLoading(false);
    };

    if (userId) {
      load();
    }
  }, [userId, childId, fetchVideos, fetchSettings]);

  return {
    videos,
    settings,
    loading,
    error,
    hasAccess,
    isExpertPlus,
    addVideo,
    updateVideo,
    deleteVideo,
    toggleVideoActive,
    updateSettings,
    getVideosForChild,
    getVideosByCategory,
    refetch: () => Promise.all([fetchVideos(), fetchSettings()]),
    categoryOptions: CATEGORY_OPTIONS,
    extractVideoId,
  };
};
