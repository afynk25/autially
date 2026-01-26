-- Phase 5: Ethical Creator Monetisation System

-- 1. Add new creator roles to the existing enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'creator';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'school_creator';

-- 2. Creator Profiles table
CREATE TABLE public.creator_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    bio TEXT,
    category TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
    identity_verified BOOLEAN NOT NULL DEFAULT false,
    guidelines_accepted_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN NOT NULL DEFAULT false,
    school_name TEXT,
    school_verified BOOLEAN NOT NULL DEFAULT false,
    total_minutes_watched INTEGER NOT NULL DEFAULT 0,
    total_families_reached INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;

-- Creator profile indexes
CREATE INDEX idx_creator_profiles_user_id ON public.creator_profiles(user_id);
CREATE INDEX idx_creator_profiles_is_active ON public.creator_profiles(is_active);

-- 3. Creator Videos table (separate from custom_videos - these are monetised)
CREATE TABLE public.creator_videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE NOT NULL,
    youtube_video_id TEXT NOT NULL,
    title TEXT NOT NULL,
    title_bm TEXT,
    description TEXT,
    thumbnail_url TEXT,
    duration_seconds INTEGER,
    category TEXT NOT NULL DEFAULT 'custom',
    age_range_min INTEGER NOT NULL DEFAULT 2,
    age_range_max INTEGER NOT NULL DEFAULT 12,
    learning_goal TEXT,
    learning_goal_bm TEXT,
    moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
    moderation_notes TEXT,
    moderated_at TIMESTAMP WITH TIME ZONE,
    moderated_by TEXT,
    is_active BOOLEAN NOT NULL DEFAULT false,
    total_watch_minutes INTEGER NOT NULL DEFAULT 0,
    total_completions INTEGER NOT NULL DEFAULT 0,
    min_tier TEXT NOT NULL DEFAULT 'expert',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creator_videos ENABLE ROW LEVEL SECURITY;

-- Creator videos indexes
CREATE INDEX idx_creator_videos_creator_id ON public.creator_videos(creator_id);
CREATE INDEX idx_creator_videos_moderation_status ON public.creator_videos(moderation_status);
CREATE INDEX idx_creator_videos_category ON public.creator_videos(category);
CREATE INDEX idx_creator_videos_is_active ON public.creator_videos(is_active);

-- 4. Creator Earnings table (monthly aggregates)
CREATE TABLE public.creator_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_watch_minutes INTEGER NOT NULL DEFAULT 0,
    total_completions INTEGER NOT NULL DEFAULT 0,
    unique_families INTEGER NOT NULL DEFAULT 0,
    calculated_earnings_cents INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(creator_id, period_start)
);

-- Enable RLS
ALTER TABLE public.creator_earnings ENABLE ROW LEVEL SECURITY;

-- Creator earnings indexes
CREATE INDEX idx_creator_earnings_creator_id ON public.creator_earnings(creator_id);
CREATE INDEX idx_creator_earnings_period ON public.creator_earnings(period_start, period_end);
CREATE INDEX idx_creator_earnings_status ON public.creator_earnings(status);

-- 5. Creator Payouts table (actual payment records)
CREATE TABLE public.creator_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE NOT NULL,
    amount_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'MYR',
    payout_method TEXT NOT NULL DEFAULT 'bank_transfer',
    payout_reference TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    processed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creator_payouts ENABLE ROW LEVEL SECURITY;

-- Creator payouts indexes
CREATE INDEX idx_creator_payouts_creator_id ON public.creator_payouts(creator_id);
CREATE INDEX idx_creator_payouts_status ON public.creator_payouts(status);

-- 6. School Playlists table
CREATE TABLE public.school_playlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    title_bm TEXT,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'school',
    week_number INTEGER,
    subject TEXT,
    skill_focus TEXT,
    video_ids UUID[] NOT NULL DEFAULT '{}'::UUID[],
    is_active BOOLEAN NOT NULL DEFAULT true,
    min_tier TEXT NOT NULL DEFAULT 'expert_plus',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.school_playlists ENABLE ROW LEVEL SECURITY;

-- School playlists indexes
CREATE INDEX idx_school_playlists_creator_id ON public.school_playlists(creator_id);
CREATE INDEX idx_school_playlists_category ON public.school_playlists(category);

-- 7. Parent Creator Settings (which creator content is enabled per child)
CREATE TABLE public.parent_creator_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    child_id TEXT NOT NULL,
    creator_content_enabled BOOLEAN NOT NULL DEFAULT false,
    school_content_enabled BOOLEAN NOT NULL DEFAULT false,
    enabled_creator_ids UUID[] NOT NULL DEFAULT '{}'::UUID[],
    enabled_playlist_ids UUID[] NOT NULL DEFAULT '{}'::UUID[],
    daily_creator_limit_minutes INTEGER NOT NULL DEFAULT 30,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, child_id)
);

-- Enable RLS
ALTER TABLE public.parent_creator_settings ENABLE ROW LEVEL SECURITY;

-- Parent creator settings indexes
CREATE INDEX idx_parent_creator_settings_user_child ON public.parent_creator_settings(user_id, child_id);

-- 8. Creator Watch Sessions (for earnings calculation)
CREATE TABLE public.creator_watch_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_video_id UUID REFERENCES public.creator_videos(id) ON DELETE CASCADE NOT NULL,
    user_id TEXT NOT NULL,
    child_id TEXT NOT NULL,
    watch_duration_seconds INTEGER NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT false,
    calm_session BOOLEAN NOT NULL DEFAULT true,
    watch_date DATE NOT NULL DEFAULT CURRENT_DATE,
    watched_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.creator_watch_sessions ENABLE ROW LEVEL SECURITY;

-- Creator watch sessions indexes
CREATE INDEX idx_creator_watch_sessions_video ON public.creator_watch_sessions(creator_video_id);
CREATE INDEX idx_creator_watch_sessions_user ON public.creator_watch_sessions(user_id);
CREATE INDEX idx_creator_watch_sessions_date ON public.creator_watch_sessions(watch_date);

-- 9. Video Reports table (for parent reporting)
CREATE TABLE public.video_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID,
    creator_video_id UUID REFERENCES public.creator_videos(id) ON DELETE SET NULL,
    reported_by TEXT NOT NULL,
    reason TEXT NOT NULL,
    details TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    reviewed_by TEXT,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.video_reports ENABLE ROW LEVEL SECURITY;

-- Video reports indexes
CREATE INDEX idx_video_reports_status ON public.video_reports(status);
CREATE INDEX idx_video_reports_reporter ON public.video_reports(reported_by);

-- =============================================
-- RLS POLICIES
-- =============================================

-- Creator Profiles Policies
CREATE POLICY "Creators can view their own profile"
ON public.creator_profiles FOR SELECT
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Creators can update their own profile"
ON public.creator_profiles FOR UPDATE
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Users can create their own creator profile"
ON public.creator_profiles FOR INSERT
WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Admins can manage all creator profiles"
ON public.creator_profiles FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

CREATE POLICY "Active creators visible to authenticated users"
ON public.creator_profiles FOR SELECT
USING (is_active = true AND identity_verified = true);

-- Creator Videos Policies
CREATE POLICY "Creators can view their own videos"
ON public.creator_videos FOR SELECT
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Creators can insert their own videos"
ON public.creator_videos FOR INSERT
WITH CHECK (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Creators can update their own videos"
ON public.creator_videos FOR UPDATE
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Creators can delete their own videos"
ON public.creator_videos FOR DELETE
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Approved videos visible to all authenticated"
ON public.creator_videos FOR SELECT
USING (moderation_status = 'approved' AND is_active = true);

CREATE POLICY "Admins can manage all creator videos"
ON public.creator_videos FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- Creator Earnings Policies
CREATE POLICY "Creators can view their own earnings"
ON public.creator_earnings FOR SELECT
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Admins can manage all earnings"
ON public.creator_earnings FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- Creator Payouts Policies
CREATE POLICY "Creators can view their own payouts"
ON public.creator_payouts FOR SELECT
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Admins can manage all payouts"
ON public.creator_payouts FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- School Playlists Policies
CREATE POLICY "Creators can view their own playlists"
ON public.school_playlists FOR SELECT
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Creators can insert their own playlists"
ON public.school_playlists FOR INSERT
WITH CHECK (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Creators can update their own playlists"
ON public.school_playlists FOR UPDATE
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Creators can delete their own playlists"
ON public.school_playlists FOR DELETE
USING (
    creator_id IN (
        SELECT id FROM public.creator_profiles 
        WHERE user_id = (current_setting('request.jwt.claims', true)::json->>'sub')
    )
);

CREATE POLICY "Active playlists visible to all authenticated"
ON public.school_playlists FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage all playlists"
ON public.school_playlists FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- Parent Creator Settings Policies
CREATE POLICY "Parents can view their own creator settings"
ON public.parent_creator_settings FOR SELECT
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Parents can insert their own creator settings"
ON public.parent_creator_settings FOR INSERT
WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Parents can update their own creator settings"
ON public.parent_creator_settings FOR UPDATE
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Parents can delete their own creator settings"
ON public.parent_creator_settings FOR DELETE
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

-- Creator Watch Sessions Policies
CREATE POLICY "Parents can view their own watch sessions"
ON public.creator_watch_sessions FOR SELECT
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Parents can insert watch sessions"
ON public.creator_watch_sessions FOR INSERT
WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Parents can update their own watch sessions"
ON public.creator_watch_sessions FOR UPDATE
USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Admins can view all watch sessions"
ON public.creator_watch_sessions FOR SELECT
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- Video Reports Policies
CREATE POLICY "Users can create reports"
ON public.video_reports FOR INSERT
WITH CHECK (reported_by = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Users can view their own reports"
ON public.video_reports FOR SELECT
USING (reported_by = (current_setting('request.jwt.claims', true)::json->>'sub'));

CREATE POLICY "Admins can manage all reports"
ON public.video_reports FOR ALL
USING (public.has_role(current_setting('request.jwt.claims', true)::json->>'sub', 'admin'));

-- =============================================
-- TRIGGERS for updated_at
-- =============================================

CREATE TRIGGER update_creator_profiles_updated_at
BEFORE UPDATE ON public.creator_profiles
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_creator_videos_updated_at
BEFORE UPDATE ON public.creator_videos
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_creator_earnings_updated_at
BEFORE UPDATE ON public.creator_earnings
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_creator_payouts_updated_at
BEFORE UPDATE ON public.creator_payouts
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_school_playlists_updated_at
BEFORE UPDATE ON public.school_playlists
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_parent_creator_settings_updated_at
BEFORE UPDATE ON public.parent_creator_settings
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_creator_watch_sessions_updated_at
BEFORE UPDATE ON public.creator_watch_sessions
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();

CREATE TRIGGER update_video_reports_updated_at
BEFORE UPDATE ON public.video_reports
FOR EACH ROW EXECUTE FUNCTION public.update_video_tables_updated_at();