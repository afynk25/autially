import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';
import { useParentChannelSettings } from '@/hooks/useParentChannelSettings';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';

export interface WhitelistedChannel {
  id: string;
  channel_id: string;
  channel_name: string;
  channel_name_bm?: string;
  channel_thumbnail_url: string | null;
  description: string | null;
  categories: string[];
  icon?: string;
  is_active: boolean;
  min_tier: string;
  isCustom?: boolean;
}

export interface WhitelistedVideo {
  id: string;
  video_id: string;
  title: string;
  title_bm: string | null;
  thumbnail_url: string | null;
  description: string | null;
  duration_seconds: number | null;
  categories: string[];
  suggested_activity: string | null;
  suggested_activity_bm: string | null;
  min_tier: string;
  channel_id: string | null;
}

export const useVideoChannels = () => {
  const { profile } = useFirestoreProfile();
  const { user } = useAuth();
  const { activeChildId } = useActiveChild();
  const [channels, setChannels] = useState<WhitelistedChannel[]>([]);
  const [videos, setVideos] = useState<WhitelistedVideo[]>([]);
  const [customVideos, setCustomVideos] = useState<WhitelistedVideo[]>([]);
  const [customModeEnabled, setCustomModeEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Parent channel settings for per-child channel toggles
  const { isChannelEnabled, loading: channelSettingsLoading } = useParentChannelSettings();

  const userId = user?.uid;
  const childId = activeChildId;
  const subscriptionTier = profile.subscription || 'free';
  const hasVideoRoomAccess = subscriptionTier === 'expert' || subscriptionTier === 'expert_plus';
  const isExpertPlus = subscriptionTier === 'expert_plus';

  // Fetch channels
  const fetchChannels = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('whitelisted_channels')
        .select('*')
        .eq('is_active', true);

      if (fetchError) throw fetchError;

      const typedChannels = (data || []).map(channel => ({
        ...channel,
        categories: (channel.categories as unknown as string[]) || [],
        min_tier: (channel as { min_tier?: string }).min_tier || 'expert',
        channel_name_bm: (channel as { channel_name_bm?: string }).channel_name_bm,
        icon: (channel as { icon?: string }).icon,
      }));

      setChannels(typedChannels);
    } catch (err) {
      console.error('Error fetching channels:', err);
      setError('Failed to load channels');
    }
  }, []);

  // Fetch all videos
  const fetchVideos = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('whitelisted_videos')
        .select('*')
        .eq('is_active', true);

      if (fetchError) throw fetchError;

      const typedVideos = (data || []).map(video => ({
        ...video,
        categories: (video.categories as unknown as string[]) || [],
        min_tier: (video as { min_tier?: string }).min_tier || 'expert',
      }));

      // Filter by subscription tier
      const accessibleVideos = typedVideos.filter(video => {
        if (video.min_tier === 'expert_plus') {
          return isExpertPlus;
        }
        return true;
      });

      setVideos(accessibleVideos);
    } catch (err) {
      console.error('Error fetching videos:', err);
      setError('Failed to load videos');
    }
  }, [isExpertPlus]);

  // Fetch custom videos (parent picks)
  const fetchCustomVideos = useCallback(async () => {
    if (!userId) return;

    try {
      // Fetch custom video settings
      const { data: settingsData } = await supabase
        .from('custom_video_settings')
        .select('custom_mode_enabled')
        .eq('user_id', userId)
        .eq('child_id', childId || '')
        .maybeSingle();

      setCustomModeEnabled(settingsData?.custom_mode_enabled ?? false);

      if (!settingsData?.custom_mode_enabled) {
        setCustomVideos([]);
        return;
      }

      // Fetch parent's custom videos
      const { data, error: fetchError } = await supabase
        .from('custom_videos')
        .select('*')
        .eq('added_by', userId)
        .eq('is_active', true)
        .eq('is_approved', true);

      if (fetchError) throw fetchError;

      // Map to WhitelistedVideo format
      const mappedVideos: WhitelistedVideo[] = (data || []).map(video => ({
        id: video.id,
        video_id: video.youtube_video_id,
        title: video.title,
        title_bm: video.title_bm,
        thumbnail_url: video.thumbnail_url,
        description: video.notes,
        duration_seconds: video.duration_seconds,
        categories: [video.category],
        suggested_activity: null,
        suggested_activity_bm: null,
        min_tier: video.min_tier,
        channel_id: 'parent_picks', // Virtual channel ID
      }));

      setCustomVideos(mappedVideos);
    } catch (err) {
      console.error('Error fetching custom videos:', err);
    }
  }, [userId, childId]);

  // Initial fetch
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchChannels(), fetchVideos(), fetchCustomVideos()]);
      setLoading(false);
    };
    loadData();
  }, [fetchChannels, fetchVideos, fetchCustomVideos]);

  // Get videos for a specific channel (including custom videos)
  const getVideosForChannel = useCallback((channelId: string) => {
    if (channelId === 'parent_picks') {
      return customVideos;
    }
    return videos.filter(video => video.channel_id === channelId);
  }, [videos, customVideos]);

  // Get video count per channel (including custom)
  const videoCountByChannel = useMemo(() => {
    const counts: Record<string, number> = {};
    videos.forEach(video => {
      if (video.channel_id) {
        counts[video.channel_id] = (counts[video.channel_id] || 0) + 1;
      }
    });
    // Add custom videos count
    if (customModeEnabled && customVideos.length > 0) {
      counts['parent_picks'] = customVideos.length;
    }
    return counts;
  }, [videos, customVideos, customModeEnabled]);

  // Check if channel is locked by subscription tier
  const isChannelLockedByTier = useCallback((channel: WhitelistedChannel) => {
    if (channel.min_tier === 'expert_plus' && !isExpertPlus) {
      return true;
    }
    return false;
  }, [isExpertPlus]);

  // Virtual "Parent Picks" channel
  const parentPicksChannel: WhitelistedChannel = useMemo(() => ({
    id: 'parent_picks',
    channel_id: 'parent_picks',
    channel_name: 'My Parent Picks',
    channel_name_bm: 'Pilihan Ibu Bapa',
    channel_thumbnail_url: null,
    description: 'Videos curated by you',
    categories: ['custom'],
    icon: 'parent_picks',
    is_active: true,
    min_tier: 'expert',
    isCustom: true,
  }), []);

  // Channels with video counts, lock status, and parent enable/disable
  const channelsWithMeta = useMemo(() => {
    const baseChannels = channels
      .filter(channel => {
        // Only show channels that parent has enabled (or all if no settings)
        return isChannelEnabled(channel.channel_id);
      })
      .map(channel => ({
        ...channel,
        videoCount: videoCountByChannel[channel.channel_id] || 0,
        isLocked: isChannelLockedByTier(channel),
      }));

    // Add Parent Picks channel if custom mode is enabled and has videos
    if (customModeEnabled && customVideos.length > 0 && hasVideoRoomAccess) {
      return [
        {
          ...parentPicksChannel,
          videoCount: customVideos.length,
          isLocked: false,
        },
        ...baseChannels,
      ];
    }

    return baseChannels;
  }, [channels, videoCountByChannel, isChannelLockedByTier, isChannelEnabled, customModeEnabled, customVideos, parentPicksChannel, hasVideoRoomAccess]);

  // All channels (for settings page - no parent filter)
  const allChannelsWithMeta = useMemo(() => {
    return channels.map(channel => ({
      ...channel,
      videoCount: videoCountByChannel[channel.channel_id] || 0,
      isLocked: isChannelLockedByTier(channel),
    }));
  }, [channels, videoCountByChannel, isChannelLockedByTier]);

  // All videos including custom
  const allVideos = useMemo(() => {
    if (customModeEnabled) {
      return [...videos, ...customVideos];
    }
    return videos;
  }, [videos, customVideos, customModeEnabled]);

  return {
    channels: channelsWithMeta,
    allChannels: allChannelsWithMeta,
    videos: allVideos,
    customVideos,
    customModeEnabled,
    loading: loading || channelSettingsLoading,
    error,
    hasVideoRoomAccess,
    isExpertPlus,
    getVideosForChannel,
    refetch: () => Promise.all([fetchChannels(), fetchVideos(), fetchCustomVideos()]),
  };
};
