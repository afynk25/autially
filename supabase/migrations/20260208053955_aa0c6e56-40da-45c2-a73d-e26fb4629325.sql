-- Create a function to get trending video stats (aggregated across all users)
-- Returns video_id with total completions and watch count, sorted by popularity
CREATE OR REPLACE FUNCTION public.get_trending_video_stats()
RETURNS TABLE (
  video_id text,
  total_completions bigint,
  total_watches bigint,
  popularity_score numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    vws.video_id,
    COUNT(*) FILTER (WHERE vws.completed = true) as total_completions,
    COUNT(*) as total_watches,
    -- Popularity score: weighted combination of completions and watches
    (COUNT(*) FILTER (WHERE vws.completed = true) * 2 + COUNT(*))::numeric as popularity_score
  FROM video_watch_sessions vws
  WHERE vws.watch_date >= CURRENT_DATE - INTERVAL '30 days'
  GROUP BY vws.video_id
  ORDER BY popularity_score DESC
  LIMIT 20;
$$;