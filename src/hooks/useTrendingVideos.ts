import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface TrendingVideoStat {
  video_id: string;
  total_completions: number;
  total_watches: number;
  popularity_score: number;
}

export const useTrendingVideos = () => {
  const { user } = useAuth();
  const [trendingStats, setTrendingStats] = useState<TrendingVideoStat[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrendingStats = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase.rpc('get_trending_video_stats');

      if (error) {
        console.error('Error fetching trending stats:', error);
        return;
      }

      setTrendingStats((data || []) as TrendingVideoStat[]);
    } catch (err) {
      console.error('Error fetching trending stats:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTrendingStats();
  }, [fetchTrendingStats]);

  return {
    trendingStats,
    loading,
    refetch: fetchTrendingStats,
  };
};
