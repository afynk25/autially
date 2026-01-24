-- Add min_tier column to whitelisted_channels for subscription tier-based access control
ALTER TABLE public.whitelisted_channels 
ADD COLUMN IF NOT EXISTS min_tier text NOT NULL DEFAULT 'expert';

-- Add channel_name_bm column for Malay language support
ALTER TABLE public.whitelisted_channels 
ADD COLUMN IF NOT EXISTS channel_name_bm text;

-- Add icon column for channel icons (emoji or icon name)
ALTER TABLE public.whitelisted_channels 
ADD COLUMN IF NOT EXISTS icon text;

-- Create parent_channel_settings table to track per-child channel toggles
CREATE TABLE IF NOT EXISTS public.parent_channel_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL,
  child_id text NOT NULL,
  enabled_channel_ids text[] NOT NULL DEFAULT '{}',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT unique_user_child_channel_settings UNIQUE (user_id, child_id)
);

-- Enable RLS on parent_channel_settings
ALTER TABLE public.parent_channel_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for parent_channel_settings
CREATE POLICY "Users can view their own channel settings" 
ON public.parent_channel_settings 
FOR SELECT 
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can create their own channel settings" 
ON public.parent_channel_settings 
FOR INSERT 
WITH CHECK (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can update their own channel settings" 
ON public.parent_channel_settings 
FOR UPDATE 
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

CREATE POLICY "Users can delete their own channel settings" 
ON public.parent_channel_settings 
FOR DELETE 
USING (user_id = ((current_setting('request.jwt.claims'::text, true))::json ->> 'sub'::text));

-- Create trigger for updating updated_at timestamp
CREATE TRIGGER update_parent_channel_settings_updated_at
BEFORE UPDATE ON public.parent_channel_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_video_tables_updated_at();