-- Phase 4.5: Custom Video Mode for Parents & Teachers

-- Create custom_videos table for parent/teacher curated content
CREATE TABLE public.custom_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  youtube_video_id text NOT NULL,
  title text NOT NULL,
  title_bm text,
  thumbnail_url text,
  duration_seconds integer,
  category text NOT NULL DEFAULT 'custom',
  tags text[] DEFAULT '{}',
  added_by text NOT NULL,
  added_by_role text NOT NULL DEFAULT 'parent',
  child_id text,
  class_id text,
  is_approved boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  min_tier text NOT NULL DEFAULT 'expert',
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT valid_category CHECK (category IN ('speech', 'daily_skills', 'school', 'music', 'cartoon', 'custom', 'sensory_calm', 'social_stories')),
  CONSTRAINT valid_role CHECK (added_by_role IN ('parent', 'teacher')),
  CONSTRAINT valid_tier CHECK (min_tier IN ('expert', 'expert_plus'))
);

-- Create custom_video_settings table for per-child custom video preferences
CREATE TABLE public.custom_video_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  child_id text NOT NULL,
  custom_mode_enabled boolean NOT NULL DEFAULT false,
  daily_time_limit_minutes integer NOT NULL DEFAULT 30,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, child_id)
);

-- Enable RLS on both tables
ALTER TABLE public.custom_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_video_settings ENABLE ROW LEVEL SECURITY;

-- RLS policies for custom_videos
CREATE POLICY "Parents can view their own custom videos"
ON public.custom_videos FOR SELECT
USING (added_by = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Parents can create custom videos"
ON public.custom_videos FOR INSERT
WITH CHECK (added_by = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Parents can update their own custom videos"
ON public.custom_videos FOR UPDATE
USING (added_by = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Parents can delete their own custom videos"
ON public.custom_videos FOR DELETE
USING (added_by = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

-- RLS policies for custom_video_settings
CREATE POLICY "Users can view their own custom video settings"
ON public.custom_video_settings FOR SELECT
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can create their own custom video settings"
ON public.custom_video_settings FOR INSERT
WITH CHECK (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can update their own custom video settings"
ON public.custom_video_settings FOR UPDATE
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can delete their own custom video settings"
ON public.custom_video_settings FOR DELETE
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

-- Create indexes for efficient queries
CREATE INDEX idx_custom_videos_added_by ON public.custom_videos (added_by);
CREATE INDEX idx_custom_videos_child_id ON public.custom_videos (child_id);
CREATE INDEX idx_custom_videos_category ON public.custom_videos (category);
CREATE INDEX idx_custom_video_settings_user_child ON public.custom_video_settings (user_id, child_id);

-- Create trigger for updated_at
CREATE TRIGGER update_custom_videos_updated_at
BEFORE UPDATE ON public.custom_videos
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_custom_video_settings_updated_at
BEFORE UPDATE ON public.custom_video_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();