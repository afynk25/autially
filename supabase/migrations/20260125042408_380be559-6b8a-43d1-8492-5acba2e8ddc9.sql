-- Phase 4: Add watch history tracking columns and tracking preferences

-- Add channel_id and completed columns to video_watch_sessions
ALTER TABLE public.video_watch_sessions 
ADD COLUMN IF NOT EXISTS channel_id text,
ADD COLUMN IF NOT EXISTS completed boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS watched_at timestamp with time zone NOT NULL DEFAULT now();

-- Add tracking_enabled to video_room_settings (OFF for Free, ON for Expert+)
ALTER TABLE public.video_room_settings 
ADD COLUMN IF NOT EXISTS tracking_enabled boolean NOT NULL DEFAULT true;

-- Create index for efficient querying by date and user
CREATE INDEX IF NOT EXISTS idx_watch_sessions_user_date 
ON public.video_watch_sessions (user_id, child_id, watch_date DESC);

-- Create index for weekly aggregations
CREATE INDEX IF NOT EXISTS idx_watch_sessions_channel 
ON public.video_watch_sessions (user_id, child_id, channel_id, watch_date);

-- Create a function to auto-delete old watch history (30 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_watch_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.video_watch_sessions 
  WHERE watch_date < CURRENT_DATE - INTERVAL '30 days';
END;
$$;