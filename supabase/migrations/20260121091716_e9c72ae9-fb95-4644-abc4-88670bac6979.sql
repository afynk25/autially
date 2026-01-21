-- Restrict storage policies to block direct client access for profile-images bucket
-- Only the edge function with service_role key can write to storage

-- Drop existing permissive INSERT policy
DROP POLICY IF EXISTS "Allow profile image uploads" ON storage.objects;

-- Drop existing permissive UPDATE policy
DROP POLICY IF EXISTS "Allow profile image updates" ON storage.objects;

-- Drop existing permissive DELETE policy
DROP POLICY IF EXISTS "Allow profile image deletes" ON storage.objects;

-- Create restrictive INSERT policy that blocks all direct client uploads
-- Edge function uses service_role key which bypasses RLS
CREATE POLICY "Block direct profile image uploads"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id != 'profile-images');

-- Create restrictive UPDATE policy that blocks all direct client updates
CREATE POLICY "Block direct profile image updates"
  ON storage.objects FOR UPDATE
  USING (bucket_id != 'profile-images')
  WITH CHECK (bucket_id != 'profile-images');

-- Create restrictive DELETE policy that blocks all direct client deletes
CREATE POLICY "Block direct profile image deletes"
  ON storage.objects FOR DELETE
  USING (bucket_id != 'profile-images');

-- Keep the public SELECT policy for avatar display (already exists from earlier migration)