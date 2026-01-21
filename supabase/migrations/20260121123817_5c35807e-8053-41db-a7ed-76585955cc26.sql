-- Create enum for video categories
CREATE TYPE public.video_category AS ENUM ('abc', 'emosi', 'rutin', 'sensori', 'komunikasi');

-- Create enum for user roles (for admin management)
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- User roles table for admin access control
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id TEXT, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Whitelisted YouTube channels (admin-managed)
CREATE TABLE public.whitelisted_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id TEXT NOT NULL UNIQUE,
    channel_name TEXT NOT NULL,
    channel_thumbnail_url TEXT,
    description TEXT,
    categories video_category[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    added_by TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on whitelisted_channels
ALTER TABLE public.whitelisted_channels ENABLE ROW LEVEL SECURITY;

-- Whitelisted individual videos (admin-managed)
CREATE TABLE public.whitelisted_videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    title_bm TEXT,
    thumbnail_url TEXT,
    description TEXT,
    duration_seconds INTEGER,
    channel_id TEXT,
    categories video_category[] NOT NULL DEFAULT '{}',
    suggested_activity TEXT,
    suggested_activity_bm TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    added_by TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on whitelisted_videos
ALTER TABLE public.whitelisted_videos ENABLE ROW LEVEL SECURITY;

-- Parent video room settings (per child)
CREATE TABLE public.video_room_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    child_id TEXT NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    daily_time_limit_minutes INTEGER NOT NULL DEFAULT 20,
    allowed_categories video_category[] NOT NULL DEFAULT ARRAY['abc', 'emosi', 'rutin', 'sensori', 'komunikasi']::video_category[],
    autoplay_enabled BOOLEAN NOT NULL DEFAULT false,
    volume_default INTEGER NOT NULL DEFAULT 50,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, child_id)
);

-- Enable RLS on video_room_settings
ALTER TABLE public.video_room_settings ENABLE ROW LEVEL SECURITY;

-- Daily watch sessions tracking
CREATE TABLE public.video_watch_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    child_id TEXT NOT NULL,
    video_id TEXT NOT NULL,
    watch_date DATE NOT NULL DEFAULT CURRENT_DATE,
    watch_duration_seconds INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on video_watch_sessions
ALTER TABLE public.video_watch_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_roles (only admins can manage)
CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

CREATE POLICY "Admins can insert roles"
ON public.user_roles FOR INSERT
WITH CHECK (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

CREATE POLICY "Admins can delete roles"
ON public.user_roles FOR DELETE
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- RLS Policies for whitelisted_channels
CREATE POLICY "Anyone authenticated can view active channels"
ON public.whitelisted_channels FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage channels"
ON public.whitelisted_channels FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- RLS Policies for whitelisted_videos
CREATE POLICY "Anyone authenticated can view active videos"
ON public.whitelisted_videos FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage videos"
ON public.whitelisted_videos FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- RLS Policies for video_room_settings (users manage their own)
CREATE POLICY "Users can view their own settings"
ON public.video_room_settings FOR SELECT
USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can create their own settings"
ON public.video_room_settings FOR INSERT
WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can update their own settings"
ON public.video_room_settings FOR UPDATE
USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can delete their own settings"
ON public.video_room_settings FOR DELETE
USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- RLS Policies for video_watch_sessions (users manage their own)
CREATE POLICY "Users can view their own watch sessions"
ON public.video_watch_sessions FOR SELECT
USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can create their own watch sessions"
ON public.video_watch_sessions FOR INSERT
WITH CHECK (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "Users can update their own watch sessions"
ON public.video_watch_sessions FOR UPDATE
USING (user_id = current_setting('request.jwt.claims', true)::json->>'sub');

-- Trigger for updating timestamps
CREATE OR REPLACE FUNCTION public.update_video_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_whitelisted_channels_updated_at
BEFORE UPDATE ON public.whitelisted_channels
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_whitelisted_videos_updated_at
BEFORE UPDATE ON public.whitelisted_videos
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_video_room_settings_updated_at
BEFORE UPDATE ON public.video_room_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_video_watch_sessions_updated_at
BEFORE UPDATE ON public.video_watch_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();

-- Insert some initial sample whitelisted educational videos for demo
INSERT INTO public.whitelisted_videos (video_id, title, title_bm, categories, suggested_activity, suggested_activity_bm, added_by, duration_seconds)
VALUES 
  ('dQw4w9WgXcQ', 'ABC Song for Children', 'Lagu ABC untuk Kanak-kanak', ARRAY['abc']::video_category[], 'Practice writing letters A-Z on paper', 'Latihan menulis huruf A-Z di atas kertas', 'system', 180),
  ('ZbZSe6N_BXs', 'Happy Emotions Song', 'Lagu Emosi Gembira', ARRAY['emosi']::video_category[], 'Draw faces showing different emotions', 'Lukis muka yang menunjukkan emosi berbeza', 'system', 150),
  ('L_jWHffIx5E', 'Morning Routine Song', 'Lagu Rutin Pagi', ARRAY['rutin']::video_category[], 'Practice brushing teeth together', 'Latihan gosok gigi bersama-sama', 'system', 200);