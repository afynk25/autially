import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { supabase } from '@/integrations/supabase/client';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';

import { VideoOrientation, VideoAspectRatio } from '@/components/video-room/VideoPlayer';

interface WhitelistedVideo {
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
  orientation: VideoOrientation;
  aspect_ratio: VideoAspectRatio;
}

interface VideoRoomSettings {
  is_enabled: boolean;
  daily_time_limit_minutes: number;
  allowed_categories: string[];
  autoplay_enabled: boolean;
  volume_default: number;
}

interface WatchSession {
  watch_duration_seconds: number;
}

const defaultSettings: VideoRoomSettings = {
  is_enabled: true,
  daily_time_limit_minutes: 20,
  allowed_categories: ['speech', 'sensory_calm', 'daily_skills', 'social_stories'],
  autoplay_enabled: false,
  volume_default: 50,
};

export const useVideoRoom = () => {
  const { user } = useAuth();
  const { activeChildId } = useActiveChild();
  const { profile } = useFirestoreProfile();
  const [videos, setVideos] = useState<WhitelistedVideo[]>([]);
  const [settings, setSettings] = useState<VideoRoomSettings>(defaultSettings);
  const [todayWatchTime, setTodayWatchTime] = useState(0); // in seconds
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.uid;
  const childId = activeChildId;
  // subscription is stored as the tier string directly
  const subscriptionTier = profile.subscription || 'free';

  // Check if user has access to Video Room (Expert or Expert Plus)
  const hasVideoRoomAccess = subscriptionTier === 'expert' || subscriptionTier === 'expert_plus';
  const isExpertPlus = subscriptionTier === 'expert_plus';

  // Fetch whitelisted videos
  const fetchVideos = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('whitelisted_videos')
        .select('*')
        .eq('is_active', true);

      if (fetchError) throw fetchError;
      
      // Cast and filter by subscription tier
      const typedVideos = (data || []).map(video => ({
        ...video,
        categories: (video.categories as unknown as string[]) || [],
        min_tier: (video as { min_tier?: string }).min_tier || 'expert',
        orientation: ((video as { orientation?: string }).orientation || 'landscape') as VideoOrientation,
        aspect_ratio: ((video as { aspect_ratio?: string }).aspect_ratio || '16:9') as VideoAspectRatio,
      }));
      
      // Filter videos based on subscription tier
      const accessibleVideos = typedVideos.filter(video => {
        if (video.min_tier === 'expert_plus') {
          return isExpertPlus;
        }
        return true; // 'expert' tier videos are accessible to both
      });
      
      setVideos(accessibleVideos);
    } catch (err) {
      console.error('Error fetching videos:', err);
      setError('Failed to load videos');
    }
  }, [isExpertPlus]);

  // Fetch settings for current child
  const fetchSettings = useCallback(async () => {
    if (!userId || !childId) return;

    try {
      const { data, error: fetchError } = await supabase
        .from('video_room_settings')
        .select('*')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (data) {
        setSettings({
          is_enabled: data.is_enabled,
          daily_time_limit_minutes: data.daily_time_limit_minutes,
          allowed_categories: (data.allowed_categories as unknown as string[]) || defaultSettings.allowed_categories,
          autoplay_enabled: data.autoplay_enabled,
          volume_default: data.volume_default,
        });
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      // Use defaults if no settings found
    }
  }, [userId, childId]);

  // Fetch today's watch time
  const fetchTodayWatchTime = useCallback(async () => {
    if (!userId || !childId) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error: fetchError } = await supabase
        .from('video_watch_sessions')
        .select('watch_duration_seconds')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .eq('watch_date', today);

      if (fetchError) throw fetchError;

      const totalSeconds = (data || []).reduce(
        (sum: number, session: WatchSession) => sum + (session.watch_duration_seconds || 0), 
        0
      );
      setTodayWatchTime(totalSeconds);
    } catch (err) {
      console.error('Error fetching watch time:', err);
    }
  }, [userId, childId]);

  // Update settings
  const updateSettings = useCallback(async (newSettings: Partial<VideoRoomSettings>) => {
    if (!userId || !childId) return;

    try {
      const updatedSettings = { ...settings, ...newSettings };
      
      // Check if settings exist
      const { data: existing } = await supabase
        .from('video_room_settings')
        .select('id')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (existing) {
        // Update existing
        const { error: updateError } = await supabase
          .from('video_room_settings')
          .update({
            is_enabled: updatedSettings.is_enabled,
            daily_time_limit_minutes: updatedSettings.daily_time_limit_minutes,
            allowed_categories: updatedSettings.allowed_categories,
            autoplay_enabled: updatedSettings.autoplay_enabled,
            volume_default: updatedSettings.volume_default,
          })
          .eq('id', existing.id);
        
        if (updateError) throw updateError;
      } else {
        // Insert new
        const { error: insertError } = await supabase
          .from('video_room_settings')
          .insert([{
            user_id: userId,
            child_id: childId,
            is_enabled: updatedSettings.is_enabled,
            daily_time_limit_minutes: updatedSettings.daily_time_limit_minutes,
            allowed_categories: updatedSettings.allowed_categories,
            autoplay_enabled: updatedSettings.autoplay_enabled,
            volume_default: updatedSettings.volume_default,
          }]);
        
        if (insertError) throw insertError;
      }
      
      setSettings(updatedSettings);
    } catch (err) {
      console.error('Error updating settings:', err);
      throw err;
    }
  }, [userId, childId, settings]);

  // Log watch time with channel and completion tracking
  const logWatchTime = useCallback(async (
    videoId: string, 
    durationSeconds: number, 
    channelId?: string,
    completed?: boolean
  ) => {
    if (!userId || !childId) return;

    try {
      const today = new Date().toISOString().split('T')[0];

      // Check if session exists for this video today
      const { data: existing } = await supabase
        .from('video_watch_sessions')
        .select('id, watch_duration_seconds')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .eq('video_id', videoId)
        .eq('watch_date', today)
        .maybeSingle();

      if (existing) {
        // Update existing session
        const updateData: Record<string, unknown> = {
          watch_duration_seconds: existing.watch_duration_seconds + durationSeconds,
          watched_at: new Date().toISOString(),
        };
        if (completed !== undefined) {
          updateData.completed = completed;
        }
        
        await supabase
          .from('video_watch_sessions')
          .update(updateData)
          .eq('id', existing.id);
      } else {
        // Create new session
        await supabase
          .from('video_watch_sessions')
          .insert([{
            user_id: userId,
            child_id: childId,
            video_id: videoId,
            channel_id: channelId || null,
            watch_duration_seconds: durationSeconds,
            completed: completed || false,
            watched_at: new Date().toISOString(),
          }]);
      }

      // Update local state
      setTodayWatchTime(prev => prev + durationSeconds);
    } catch (err) {
      console.error('Error logging watch time:', err);
    }
  }, [userId, childId]);

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchVideos(),
        fetchSettings(),
        fetchTodayWatchTime(),
      ]);
      setLoading(false);
    };

    if (userId) {
      loadData();
    }
  }, [userId, childId, fetchVideos, fetchSettings, fetchTodayWatchTime]);

  // Computed values
  const timeUsedMinutes = Math.floor(todayWatchTime / 60);
  const timeRemainingSeconds = Math.max(
    0, 
    settings.daily_time_limit_minutes * 60 - todayWatchTime
  );
  const isTimeLimitReached = timeRemainingSeconds === 0;

  // Filter videos by allowed categories
  const filteredVideos = videos.filter(video => 
    video.categories.some(cat => settings.allowed_categories.includes(cat))
  );

  return {
    videos: filteredVideos,
    allVideos: videos,
    settings,
    timeUsedMinutes,
    timeRemainingSeconds,
    isTimeLimitReached,
    loading,
    error,
    hasVideoRoomAccess,
    isExpertPlus,
    subscriptionTier,
    updateSettings,
    logWatchTime,
    refetch: () => Promise.all([fetchVideos(), fetchSettings(), fetchTodayWatchTime()]),
  };
};
