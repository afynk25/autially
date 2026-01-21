-- Fix storage policies for Firebase Auth compatibility
-- The app uses Firebase Auth where auth.uid() is always NULL
-- Make UPDATE and DELETE policies permissive like INSERT
-- This matches the INSERT policy from migration 20260121045510

-- Drop broken UPDATE and DELETE policies if they exist
DROP POLICY IF EXISTS "Users can update their own profile images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own profile images" ON storage.objects;

-- Create permissive UPDATE policy for profile-images bucket
CREATE POLICY "Allow profile image updates"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'profile-images')
  WITH CHECK (bucket_id = 'profile-images');

-- Create permissive DELETE policy for profile-images bucket
CREATE POLICY "Allow profile image deletes"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'profile-images');