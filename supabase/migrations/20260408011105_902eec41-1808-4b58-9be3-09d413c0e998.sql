
-- Behavior logs table for Therapist Buddy
CREATE TABLE public.behavior_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  child_id TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  description TEXT NOT NULL,
  severity INTEGER NOT NULL DEFAULT 3,
  ai_response TEXT,
  logged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.behavior_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view their own behavior logs"
ON public.behavior_logs FOR SELECT
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Parents can create behavior logs"
ON public.behavior_logs FOR INSERT
WITH CHECK (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Parents can update their own behavior logs"
ON public.behavior_logs FOR UPDATE
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Parents can delete their own behavior logs"
ON public.behavior_logs FOR DELETE
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE INDEX idx_behavior_logs_user ON public.behavior_logs(user_id);
CREATE INDEX idx_behavior_logs_child ON public.behavior_logs(child_id);
CREATE INDEX idx_behavior_logs_category ON public.behavior_logs(category);

-- Kindergarten students table
CREATE TABLE public.kindergarten_students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  kindergarten_user_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_age INTEGER,
  risk_level TEXT NOT NULL DEFAULT 'not_screened',
  screening_score INTEGER,
  last_activity_at TIMESTAMP WITH TIME ZONE,
  sessions_completed INTEGER NOT NULL DEFAULT 0,
  sessions_this_week INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.kindergarten_students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School creators can view their own students"
ON public.kindergarten_students FOR SELECT
USING (kindergarten_user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "School creators can create students"
ON public.kindergarten_students FOR INSERT
WITH CHECK (kindergarten_user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "School creators can update their own students"
ON public.kindergarten_students FOR UPDATE
USING (kindergarten_user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "School creators can delete their own students"
ON public.kindergarten_students FOR DELETE
USING (kindergarten_user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Admins can manage all kindergarten students"
ON public.kindergarten_students FOR ALL
USING (has_role(((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text), 'admin'::app_role));

CREATE INDEX idx_kg_students_user ON public.kindergarten_students(kindergarten_user_id);

-- Kindergarten certifications table
CREATE TABLE public.kindergarten_certifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  kindergarten_name TEXT NOT NULL,
  certification_status TEXT NOT NULL DEFAULT 'in_progress',
  modules_completed INTEGER NOT NULL DEFAULT 0,
  total_modules INTEGER NOT NULL DEFAULT 5,
  certificate_issued_at TIMESTAMP WITH TIME ZONE,
  certificate_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.kindergarten_certifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own certifications"
ON public.kindergarten_certifications FOR SELECT
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can create their own certifications"
ON public.kindergarten_certifications FOR INSERT
WITH CHECK (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can update their own certifications"
ON public.kindergarten_certifications FOR UPDATE
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Admins can manage all certifications"
ON public.kindergarten_certifications FOR ALL
USING (has_role(((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text), 'admin'::app_role));

CREATE INDEX idx_kg_cert_user ON public.kindergarten_certifications(user_id);
