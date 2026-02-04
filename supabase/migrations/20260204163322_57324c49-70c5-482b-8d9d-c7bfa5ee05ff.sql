-- Add orientation and aspect_ratio columns to all video tables
-- Supports: portrait (9:16) and landscape (16:9)

-- 1. Update whitelisted_videos table
ALTER TABLE public.whitelisted_videos 
ADD COLUMN IF NOT EXISTS orientation text NOT NULL DEFAULT 'landscape' 
CHECK (orientation IN ('portrait', 'landscape'));

ALTER TABLE public.whitelisted_videos 
ADD COLUMN IF NOT EXISTS aspect_ratio text NOT NULL DEFAULT '16:9' 
CHECK (aspect_ratio IN ('9:16', '16:9'));

-- 2. Update creator_videos table
ALTER TABLE public.creator_videos 
ADD COLUMN IF NOT EXISTS orientation text NOT NULL DEFAULT 'landscape' 
CHECK (orientation IN ('portrait', 'landscape'));

ALTER TABLE public.creator_videos 
ADD COLUMN IF NOT EXISTS aspect_ratio text NOT NULL DEFAULT '16:9' 
CHECK (aspect_ratio IN ('9:16', '16:9'));

-- 3. Update custom_videos table
ALTER TABLE public.custom_videos 
ADD COLUMN IF NOT EXISTS orientation text NOT NULL DEFAULT 'landscape' 
CHECK (orientation IN ('portrait', 'landscape'));

ALTER TABLE public.custom_videos 
ADD COLUMN IF NOT EXISTS aspect_ratio text NOT NULL DEFAULT '16:9' 
CHECK (aspect_ratio IN ('9:16', '16:9'));

-- 4. Update the creator_videos_public view to include new fields
DROP VIEW IF EXISTS public.creator_videos_public;

CREATE VIEW public.creator_videos_public 
WITH (security_invoker = true)
AS
SELECT 
  v.id,
  v.youtube_video_id,
  v.title,
  v.title_bm,
  v.description,
  v.thumbnail_url,
  v.category,
  v.duration_seconds,
  v.age_range_min,
  v.age_range_max,
  v.learning_goal,
  v.learning_goal_bm,
  v.min_tier,
  v.total_watch_minutes,
  v.total_completions,
  v.created_at,
  v.orientation,
  v.aspect_ratio,
  c.display_name as creator_display_name
FROM public.creator_videos v
JOIN public.creator_profiles c ON v.creator_id = c.id
WHERE v.moderation_status = 'approved' AND v.is_active = true;

GRANT SELECT ON public.creator_videos_public TO authenticated;