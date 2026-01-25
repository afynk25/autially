import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveChild } from '@/contexts/ActiveChildContext';
import { supabase } from '@/integrations/supabase/client';
import { useFirestoreProfile } from '@/hooks/useFirestoreProfile';

interface WatchSession {
  id: string;
  video_id: string;
  channel_id: string | null;
  watch_duration_seconds: number;
  completed: boolean;
  watch_date: string;
  watched_at: string;
}

interface ChannelWatchStat {
  channel_id: string;
  channel_name: string;
  channel_name_bm: string | null;
  icon: string | null;
  total_seconds: number;
  session_count: number;
}

interface WeeklyInsight {
  preferredChannel: ChannelWatchStat | null;
  averageSessionMinutes: number;
  totalMinutesThisWeek: number;
  totalSessionsThisWeek: number;
  channelsWatched: string[];
}

interface DailyInsight {
  totalMinutesToday: number;
  channelsWatchedToday: ChannelWatchStat[];
  sessionsToday: number;
}

export const useVideoWatchHistory = () => {
  const { user } = useAuth();
  const { activeChildId } = useActiveChild();
  const { profile } = useFirestoreProfile();
  
  const [sessions, setSessions] = useState<WatchSession[]>([]);
  const [channelMap, setChannelMap] = useState<Map<string, { name: string; name_bm: string | null; icon: string | null }>>(new Map());
  const [trackingEnabled, setTrackingEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const userId = user?.uid;
  const childId = activeChildId;
  const subscriptionTier = profile.subscription || 'free';
  
  // Free tier has tracking disabled by default
  const canTrack = subscriptionTier === 'expert' || subscriptionTier === 'expert_plus';

  // Fetch watch history for last 30 days
  const fetchHistory = useCallback(async () => {
    if (!userId || !childId) return;

    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const startDate = thirtyDaysAgo.toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('video_watch_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .gte('watch_date', startDate)
        .order('watch_date', { ascending: false });

      if (error) throw error;
      
      setSessions((data || []) as WatchSession[]);
    } catch (err) {
      console.error('Error fetching watch history:', err);
    }
  }, [userId, childId]);

  // Fetch channel info for mapping
  const fetchChannels = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('whitelisted_channels')
        .select('channel_id, channel_name, channel_name_bm, icon')
        .eq('is_active', true);

      if (error) throw error;

      const map = new Map<string, { name: string; name_bm: string | null; icon: string | null }>();
      (data || []).forEach(ch => {
        map.set(ch.channel_id, { 
          name: ch.channel_name, 
          name_bm: ch.channel_name_bm,
          icon: ch.icon 
        });
      });
      setChannelMap(map);
    } catch (err) {
      console.error('Error fetching channels:', err);
    }
  }, []);

  // Fetch tracking preference
  const fetchTrackingPreference = useCallback(async () => {
    if (!userId || !childId) return;

    try {
      const { data, error } = await supabase
        .from('video_room_settings')
        .select('tracking_enabled')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (error) throw error;
      
      // Default to ON for paid plans, OFF for free
      setTrackingEnabled(data?.tracking_enabled ?? canTrack);
    } catch (err) {
      console.error('Error fetching tracking preference:', err);
    }
  }, [userId, childId, canTrack]);

  // Toggle tracking preference
  const toggleTracking = useCallback(async (enabled: boolean) => {
    if (!userId || !childId) return;

    try {
      // Check if settings exist
      const { data: existing } = await supabase
        .from('video_room_settings')
        .select('id')
        .eq('user_id', userId)
        .eq('child_id', childId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('video_room_settings')
          .update({ tracking_enabled: enabled })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('video_room_settings')
          .insert([{
            user_id: userId,
            child_id: childId,
            tracking_enabled: enabled,
          }]);
      }

      setTrackingEnabled(enabled);
    } catch (err) {
      console.error('Error toggling tracking:', err);
      throw err;
    }
  }, [userId, childId]);

  // Load data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchHistory(),
        fetchChannels(),
        fetchTrackingPreference(),
      ]);
      setLoading(false);
    };

    if (userId && childId) {
      loadData();
    }
  }, [userId, childId, fetchHistory, fetchChannels, fetchTrackingPreference]);

  // Compute daily insights
  const dailyInsight: DailyInsight = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todaySessions = sessions.filter(s => s.watch_date === today);
    
    const totalSeconds = todaySessions.reduce((sum, s) => sum + s.watch_duration_seconds, 0);
    
    // Group by channel
    const channelStats = new Map<string, number>();
    todaySessions.forEach(s => {
      if (s.channel_id) {
        channelStats.set(s.channel_id, (channelStats.get(s.channel_id) || 0) + s.watch_duration_seconds);
      }
    });

    const channelsWatchedToday: ChannelWatchStat[] = Array.from(channelStats.entries()).map(([channelId, seconds]) => {
      const channelInfo = channelMap.get(channelId);
      return {
        channel_id: channelId,
        channel_name: channelInfo?.name || 'Unknown',
        channel_name_bm: channelInfo?.name_bm || null,
        icon: channelInfo?.icon || null,
        total_seconds: seconds,
        session_count: todaySessions.filter(s => s.channel_id === channelId).length,
      };
    }).sort((a, b) => b.total_seconds - a.total_seconds);

    return {
      totalMinutesToday: Math.floor(totalSeconds / 60),
      channelsWatchedToday,
      sessionsToday: todaySessions.length,
    };
  }, [sessions, channelMap]);

  // Compute weekly insights
  const weeklyInsight: WeeklyInsight = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekStart = weekAgo.toISOString().split('T')[0];
    
    const weekSessions = sessions.filter(s => s.watch_date >= weekStart);
    
    const totalSeconds = weekSessions.reduce((sum, s) => sum + s.watch_duration_seconds, 0);
    const totalSessions = weekSessions.length;
    
    // Group by channel
    const channelStats = new Map<string, { seconds: number; count: number }>();
    weekSessions.forEach(s => {
      if (s.channel_id) {
        const existing = channelStats.get(s.channel_id) || { seconds: 0, count: 0 };
        channelStats.set(s.channel_id, {
          seconds: existing.seconds + s.watch_duration_seconds,
          count: existing.count + 1,
        });
      }
    });

    // Find preferred channel
    let preferredChannel: ChannelWatchStat | null = null;
    let maxSeconds = 0;
    
    channelStats.forEach((stats, channelId) => {
      if (stats.seconds > maxSeconds) {
        maxSeconds = stats.seconds;
        const channelInfo = channelMap.get(channelId);
        preferredChannel = {
          channel_id: channelId,
          channel_name: channelInfo?.name || 'Unknown',
          channel_name_bm: channelInfo?.name_bm || null,
          icon: channelInfo?.icon || null,
          total_seconds: stats.seconds,
          session_count: stats.count,
        };
      }
    });

    return {
      preferredChannel,
      averageSessionMinutes: totalSessions > 0 ? Math.round((totalSeconds / totalSessions) / 60) : 0,
      totalMinutesThisWeek: Math.floor(totalSeconds / 60),
      totalSessionsThisWeek: totalSessions,
      channelsWatched: Array.from(channelStats.keys()),
    };
  }, [sessions, channelMap]);

  return {
    sessions,
    dailyInsight,
    weeklyInsight,
    trackingEnabled,
    canTrack,
    loading,
    toggleTracking,
    refetch: fetchHistory,
  };
};
