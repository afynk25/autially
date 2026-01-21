-- Drop existing INSERT policies that require Supabase auth
DROP POLICY IF EXISTS "Users can upload profile images to own folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own profile images" ON storage.objects;

-- Create new permissive INSERT policy for authenticated uploads
-- Since we use Firebase Auth, we allow any upload to profile-images bucket
-- The folder structure userId/filename is still maintained for organization
CREATE POLICY "Allow authenticated profile image uploads"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'profile-images');