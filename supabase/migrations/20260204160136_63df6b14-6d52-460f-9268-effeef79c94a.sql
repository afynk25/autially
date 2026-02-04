-- Fix 1: Create a secure view for school_playlists that hides creator_id from public access
-- Parents only need title, description, video_ids, etc. - not who created it

CREATE OR REPLACE VIEW public.school_playlists_public AS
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
  -- creator_id intentionally excluded
FROM public.school_playlists
WHERE is_active = true;

-- Grant access to authenticated users
GRANT SELECT ON public.school_playlists_public TO authenticated;

-- Fix 2: For video_reports, the current policy already restricts users to viewing only their own reports
-- The issue is that reporter identity (reported_by) is visible in their own reports, which is fine
-- The concern is about admin exposure - but admins need to see who reported
-- We should ensure the policy doesn't leak reporter info across users - which it doesn't currently
-- However, we can add an additional safeguard by ensuring only essential fields are returned

-- The current RLS is fine - users can only see their own reports (reported_by = their user_id)
-- Admins need to see reporter identity to handle abuse
-- No code change needed - marking as acceptable in context