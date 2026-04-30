
-- Tighten storage policy: users only see files in their own folder
DROP POLICY IF EXISTS "thali images public read" ON storage.objects;
CREATE POLICY "thali images own read" ON storage.objects FOR SELECT
  USING (bucket_id = 'thali-images' AND (auth.uid()::text = (storage.foldername(name))[1]));

DROP POLICY IF EXISTS "thali images auth upload" ON storage.objects;
CREATE POLICY "thali images own upload" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'thali-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Make the bucket private (we'll serve via signed URLs)
UPDATE storage.buckets SET public = false WHERE id = 'thali-images';

-- Lock down handle_new_user function
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
