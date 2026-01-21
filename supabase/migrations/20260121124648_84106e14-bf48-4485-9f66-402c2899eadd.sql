-- First update all columns to use text[] instead of the enum type
ALTER TABLE public.whitelisted_channels 
  ALTER COLUMN categories DROP DEFAULT,
  ALTER COLUMN categories TYPE text[] USING categories::text[];

ALTER TABLE public.whitelisted_channels 
  ALTER COLUMN categories SET DEFAULT '{}';

ALTER TABLE public.whitelisted_videos 
  ALTER COLUMN categories DROP DEFAULT,
  ALTER COLUMN categories TYPE text[] USING categories::text[];

ALTER TABLE public.whitelisted_videos 
  ALTER COLUMN categories SET DEFAULT ARRAY['speech'];

ALTER TABLE public.video_room_settings
  ALTER COLUMN allowed_categories DROP DEFAULT,
  ALTER COLUMN allowed_categories TYPE text[] USING allowed_categories::text[];

ALTER TABLE public.video_room_settings
  ALTER COLUMN allowed_categories SET DEFAULT ARRAY['speech', 'sensory_calm', 'daily_skills', 'social_stories'];

-- Now drop the old enums
DROP TYPE IF EXISTS public.video_category_v2;
DROP TYPE IF EXISTS public.video_category CASCADE;

-- Add subscription_tier column for Expert vs Expert Plus differentiation
ALTER TABLE public.video_room_settings
  ADD COLUMN IF NOT EXISTS min_subscription_tier TEXT NOT NULL DEFAULT 'expert';

-- Add video difficulty/tier for premium content differentiation
ALTER TABLE public.whitelisted_videos
  ADD COLUMN IF NOT EXISTS min_tier TEXT NOT NULL DEFAULT 'expert';

-- Update existing sample videos with new categories
UPDATE public.whitelisted_videos 
SET categories = ARRAY['speech']
WHERE categories && ARRAY['abc'];

UPDATE public.whitelisted_videos 
SET categories = ARRAY['social_stories']
WHERE categories && ARRAY['emosi'];

UPDATE public.whitelisted_videos 
SET categories = ARRAY['daily_skills']
WHERE categories && ARRAY['rutin'];

UPDATE public.whitelisted_videos 
SET categories = ARRAY['sensory_calm']
WHERE categories && ARRAY['sensori'];

-- Add more sample curated videos for each category
INSERT INTO public.whitelisted_videos (video_id, title, title_bm, categories, suggested_activity, suggested_activity_bm, added_by, duration_seconds, is_active, min_tier)
VALUES 
  -- Speech & Language
  ('2lEV0tT-aTQ', 'First Words for Babies', 'Perkataan Pertama untuk Bayi', ARRAY['speech'], 'Practice saying the words together with picture cards', 'Latihan menyebut perkataan bersama kad bergambar', 'system', 240, true, 'expert'),
  ('XqZsoesa55w', 'Baby Shark Sing Along', 'Baby Shark Nyanyi Bersama', ARRAY['speech'], 'Sing together and practice animal sounds', 'Nyanyi bersama dan latihan bunyi haiwan', 'system', 180, true, 'expert'),
  
  -- Sensory Calm
  ('FeD2KJJj0Sw', 'Gentle Ocean Waves', 'Ombak Laut Tenang', ARRAY['sensory_calm'], 'Close your eyes and take 5 deep breaths', 'Pejamkan mata dan ambil 5 nafas dalam', 'system', 300, true, 'expert'),
  ('lFcSrYw-ARY', 'Calming Music for Children', 'Muzik Menenangkan untuk Kanak-kanak', ARRAY['sensory_calm'], 'Lie down and relax for 5 minutes', 'Berbaring dan berehat selama 5 minit', 'system', 360, true, 'expert'),
  
  -- Daily Skills
  ('WB_gz4sLxWs', 'Brush Your Teeth Song', 'Lagu Gosok Gigi', ARRAY['daily_skills'], 'Practice brushing teeth with a timer', 'Latihan gosok gigi dengan pemasa', 'system', 120, true, 'expert'),
  ('3-D4XnKiOZY', 'Getting Dressed Song', 'Lagu Pakai Baju', ARRAY['daily_skills'], 'Practice putting on clothes in order', 'Latihan pakai pakaian mengikut urutan', 'system', 150, true, 'expert'),
  
  -- Social Stories
  ('Wq-n-72X7aY', 'Sharing is Caring', 'Berkongsi itu Baik', ARRAY['social_stories'], 'Practice taking turns with a toy', 'Latihan bergilir-gilir dengan mainan', 'system', 180, true, 'expert'),
  ('lOIV3LP7V_c', 'How to Say Hello', 'Cara Memberi Salam', ARRAY['social_stories'], 'Practice greeting family members', 'Latihan memberi salam kepada ahli keluarga', 'system', 120, true, 'expert')
ON CONFLICT (video_id) DO NOTHING;