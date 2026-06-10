-- Lock down portfolio-videos storage bucket. All app access goes through
-- server endpoints using the service role (which bypasses RLS). Add explicit
-- policies that deny anon/authenticated access to storage.objects for this bucket.

CREATE POLICY "portfolio_videos_no_select"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'portfolio-videos' AND false);

CREATE POLICY "portfolio_videos_no_insert"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'portfolio-videos' AND false);

CREATE POLICY "portfolio_videos_no_update"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'portfolio-videos' AND false)
WITH CHECK (bucket_id = 'portfolio-videos' AND false);

CREATE POLICY "portfolio_videos_no_delete"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id = 'portfolio-videos' AND false);
