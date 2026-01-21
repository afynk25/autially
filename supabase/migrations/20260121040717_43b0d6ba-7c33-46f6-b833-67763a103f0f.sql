-- Fix overly permissive INSERT policy
DROP POLICY "Users can create their own subscriptions" ON public.push_subscriptions;

-- The edge function will handle inserts with service role key
-- No direct user insert needed since we verify Firebase token in the edge function