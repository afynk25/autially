import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';

export interface ParentCreatorSettings {
  id: string;
  user_id: string;
  child_id: string;
  creator_content_enabled: boolean;
  school_content_enabled: boolean;
  enabled_creator_ids: string[];
  enabled_playlist_ids: string[];
  daily_creator_limit_minutes: number;
}

export interface ApprovedCreator {
  id: string;
  display_name: string;
  bio: string | null;
  category: string[];
  school_name: string | null;
  total_minutes_watched: number;
  videoCount: number;
}

export interface CreatorVideoForParent {
  id: string;
  youtube_video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  category: string;
  learning_goal: string | null;
  learning_goal_bm: string | null;
  duration_seconds: number | null;
  creator: {
    id: string;
    display_name: string;
    school_name: string | null;
  };
}

const DEFAULT_SETTINGS: Omit<ParentCreatorSettings, 'id' | 'user_id' | 'child_id'> = {
  creator_content_enabled: false,
  school_content_enabled: false,
  enabled_creator_ids: [],
  enabled_playlist_ids: [],
  daily_creator_limit_minutes: 30,
};

export const useParentCreatorSettings = () => {
  const { user } = useAuth();
  const { activeChildId } = useActiveChild();
  const [settings, setSettings] = useState<ParentCreatorSettings | null>(null);
  const [approvedCreators, setApprovedCreators] = useState<ApprovedCreator[]>([]);
  const [creatorVideos, setCreatorVideos] = useState<CreatorVideoForParent[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch parent's creator content settings for active child
  const fetchSettings = useCallback(async () => {
    if (!user?.uid || !activeChildId) {
      setSettings(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('parent_creator_settings')
        .select('*')
        .eq('user_id', user.uid)
        .eq('child_id', activeChildId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings(data as ParentCreatorSettings);
      } else {
        // Return default settings shape (not yet saved)
        setSettings({
          id: '',
          user_id: user.uid,
          child_id: activeChildId,
          ...DEFAULT_SETTINGS,
        });
      }
    } catch (err) {
      console.error('Error fetching parent creator settings:', err);
      setSettings(null);
    } finally {
      setLoading(false);
    }
  }, [user?.uid, activeChildId]);

  // Fetch approved creators list
  const fetchApprovedCreators = useCallback(async () => {
    try {
      const { data: creators, error } = await supabase
        .from('creator_profiles')
        .select('id, display_name, bio, category, school_name, total_minutes_watched')
        .eq('is_active', true)
        .eq('identity_verified', true);

      if (error) throw error;

      // Get video counts for each creator
      const creatorsWithCounts = await Promise.all(
        (creators || []).map(async (creator) => {
          const { count } = await supabase
            .from('creator_videos')
            .select('*', { count: 'exact', head: true })
            .eq('creator_id', creator.id)
            .eq('moderation_status', 'approved')
            .eq('is_active', true);

          return {
            ...creator,
            videoCount: count || 0,
          } as ApprovedCreator;
        })
      );

      setApprovedCreators(creatorsWithCounts);
    } catch (err) {
      console.error('Error fetching approved creators:', err);
      setApprovedCreators([]);
    }
  }, []);

  // Fetch approved creator videos
  const fetchCreatorVideos = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('creator_videos')
        .select(`
          id,
          youtube_video_id,
          title,
          title_bm,
          thumbnail_url,
          category,
          learning_goal,
          learning_goal_bm,
          duration_seconds,
          creator_id
        `)
        .eq('moderation_status', 'approved')
        .eq('is_active', true);

      if (error) throw error;

      // Get creator info for each video
      const videosWithCreators = await Promise.all(
        (data || []).map(async (video) => {
          const { data: creator } = await supabase
            .from('creator_profiles')
            .select('id, display_name, school_name')
            .eq('id', video.creator_id)
            .single();

          return {
            ...video,
            creator: creator || { id: video.creator_id, display_name: 'Unknown', school_name: null },
          } as CreatorVideoForParent;
        })
      );

      setCreatorVideos(videosWithCreators);
    } catch (err) {
      console.error('Error fetching creator videos:', err);
      setCreatorVideos([]);
    }
  }, []);

  // Update settings
  const updateSettings = async (updates: Partial<ParentCreatorSettings>) => {
    if (!user?.uid || !activeChildId) throw new Error('Not authenticated or no child selected');

    const settingsData = {
      user_id: user.uid,
      child_id: activeChildId,
      creator_content_enabled: updates.creator_content_enabled ?? settings?.creator_content_enabled ?? false,
      school_content_enabled: updates.school_content_enabled ?? settings?.school_content_enabled ?? false,
      enabled_creator_ids: updates.enabled_creator_ids ?? settings?.enabled_creator_ids ?? [],
      enabled_playlist_ids: updates.enabled_playlist_ids ?? settings?.enabled_playlist_ids ?? [],
      daily_creator_limit_minutes: updates.daily_creator_limit_minutes ?? settings?.daily_creator_limit_minutes ?? 30,
    };

    const { data, error } = await supabase
      .from('parent_creator_settings')
      .upsert(settingsData, { onConflict: 'user_id,child_id' })
      .select()
      .single();

    if (error) throw error;
    setSettings(data as ParentCreatorSettings);
    return data;
  };

  // Toggle creator enabled/disabled
  const toggleCreator = async (creatorId: string) => {
    const currentIds = settings?.enabled_creator_ids || [];
    const isEnabled = currentIds.includes(creatorId);
    
    const newIds = isEnabled
      ? currentIds.filter(id => id !== creatorId)
      : [...currentIds, creatorId];

    await updateSettings({ enabled_creator_ids: newIds });
  };

  // Toggle playlist enabled/disabled
  const togglePlaylist = async (playlistId: string) => {
    const currentIds = settings?.enabled_playlist_ids || [];
    const isEnabled = currentIds.includes(playlistId);
    
    const newIds = isEnabled
      ? currentIds.filter(id => id !== playlistId)
      : [...currentIds, playlistId];

    await updateSettings({ enabled_playlist_ids: newIds });
  };

  // Check if a creator is enabled
  const isCreatorEnabled = (creatorId: string): boolean => {
    return settings?.enabled_creator_ids?.includes(creatorId) || false;
  };

  // Check if a playlist is enabled
  const isPlaylistEnabled = (playlistId: string): boolean => {
    return settings?.enabled_playlist_ids?.includes(playlistId) || false;
  };

  // Get videos from enabled creators only
  const getEnabledCreatorVideos = (): CreatorVideoForParent[] => {
    if (!settings?.creator_content_enabled) return [];
    return creatorVideos.filter(v => settings.enabled_creator_ids.includes(v.creator.id));
  };

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    fetchApprovedCreators();
    fetchCreatorVideos();
  }, [fetchApprovedCreators, fetchCreatorVideos]);

  return {
    settings,
    approvedCreators,
    creatorVideos,
    loading,
    updateSettings,
    toggleCreator,
    togglePlaylist,
    isCreatorEnabled,
    isPlaylistEnabled,
    getEnabledCreatorVideos,
    refresh: fetchSettings,
  };
};
