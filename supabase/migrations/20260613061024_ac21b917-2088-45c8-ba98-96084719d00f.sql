CREATE POLICY "Backend service manages portfolio publications"
ON public.portfolio_publications
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Backend service manages portfolio slots"
ON public.portfolio_slots
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Backend service manages contact submissions"
ON public.contact_submissions
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);