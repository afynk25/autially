-- Fix 1: Create secure public view for creator_profiles
-- Hides: user_id, school_name, school_verified, identity_verified, guidelines_accepted_at
CREATE VIEW public.creator_profiles_public 
WITH (security_invoker = true)
AS
SELECT 
  id,
  display_name,
  bio,
  category,
  total_minutes_watched,
  total_families_reached,
  created_at
  -- Intentionally excluded: user_id, school_name, school_verified, identity_verified, guidelines_accepted_at, is_active, updated_at
FROM public.creator_profiles
WHERE is_active = true AND identity_verified = true;

-- Grant access to authenticated users
GRANT SELECT ON public.creator_profiles_public TO authenticated;

-- Fix 2: Create secure public view for creator_videos
-- Hides: moderation_notes, moderated_by, moderated_at, creator_id (use creator display name instead)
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
  -- Include creator display name instead of creator_id for attribution
  c.display_name as creator_display_name
  -- Intentionally excluded: creator_id, moderation_status, moderation_notes, moderated_by, moderated_at, is_active, updated_at
FROM public.creator_videos v
JOIN public.creator_profiles c ON v.creator_id = c.id
WHERE v.moderation_status = 'approved' AND v.is_active = true;