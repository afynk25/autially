-- Fix the SECURITY DEFINER view issue by recreating with SECURITY INVOKER
DROP VIEW IF EXISTS public.school_playlists_public;

CREATE VIEW public.school_playlists_public 
WITH (security_invoker = true)
AS
SELECT 
  id,
  title,
  title_bm,
  description,
  category,
  week_number,
  subject,
  skill_focus,
  video_ids,
  is_active,
  min_tier,
  created_at,
  updated_at
FROM public.school_playlists
WHERE is_active = true;

-- Grant access to authenticated users
GRANT SELECT ON public.school_playlists_public TO authenticated;