-- Fix broken RLS policies on push_subscriptions
-- The current policies use (user_id = user_id) which always evaluates to TRUE
-- Since this app uses Firebase Auth (not Supabase Auth), auth.uid() is NULL
-- All operations MUST go through the push-subscribe edge function which verifies Firebase tokens
-- We need to block all direct client access and enforce access only through the authenticated edge function

-- Drop the broken policies
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON public.push_subscriptions;
DROP POLICY IF EXISTS "Users can delete their own subscriptions" ON public.push_subscriptions;

-- Create restrictive policies that block all direct client access
-- The edge function uses service_role key which bypasses RLS
-- This ensures ONLY the authenticated edge function can access the data

-- Block all SELECT - only edge function with service_role can read
CREATE POLICY "Deny direct client read access"
  ON public.push_subscriptions FOR SELECT
  USING (false);

-- Block all INSERT - only edge function with service_role can insert
CREATE POLICY "Deny direct client insert access"
  ON public.push_subscriptions FOR INSERT
  WITH CHECK (false);

-- Block all UPDATE - only edge function with service_role can update
CREATE POLICY "Deny direct client update access"
  ON public.push_subscriptions FOR UPDATE
  USING (false);

-- Block all DELETE - only edge function with service_role can delete
CREATE POLICY "Deny direct client delete access"
  ON public.push_subscriptions FOR DELETE
  USING (false);