import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';

export interface WhitelistedChannel {
  id: string;
  channel_id: string;
  channel_name: string;
  channel_name_bm?: string;
  channel_thumbnail_url: string | null;
  description: string | null;
  categories: string[];
  is_active: boolean;
  min_tier?: string;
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
  const [channels, setChannels] = useState<WhitelistedChannel[]>([]);
  const [videos, setVideos] = useState<WhitelistedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  // Initial fetch
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchChannels(), fetchVideos()]);
      setLoading(false);
    };
    loadData();
  }, [fetchChannels, fetchVideos]);

  // Get videos for a specific channel
  const getVideosForChannel = useCallback((channelId: string) => {
    return videos.filter(video => video.channel_id === channelId);
  }, [videos]);

  // Get video count per channel
  const videoCountByChannel = useMemo(() => {
    const counts: Record<string, number> = {};
    videos.forEach(video => {
      if (video.channel_id) {
        counts[video.channel_id] = (counts[video.channel_id] || 0) + 1;
      }
    });
    return counts;
  }, [videos]);

  // Check if channel is locked (Expert Plus only)
  const isChannelLocked = useCallback((channel: WhitelistedChannel) => {
    const minTier = (channel as { min_tier?: string }).min_tier;
    if (minTier === 'expert_plus' && !isExpertPlus) {
      return true;
    }
    return false;
  }, [isExpertPlus]);

  // Channels with video counts and lock status
  const channelsWithMeta = useMemo(() => {
    return channels.map(channel => ({
      ...channel,
      videoCount: videoCountByChannel[channel.channel_id] || 0,
      isLocked: isChannelLocked(channel),
    }));
  }, [channels, videoCountByChannel, isChannelLocked]);

  return {
    channels: channelsWithMeta,
    videos,
    loading,
    error,
    hasVideoRoomAccess,
    isExpertPlus,
    getVideosForChannel,
    refetch: () => Promise.all([fetchChannels(), fetchVideos()]),
  };
};
