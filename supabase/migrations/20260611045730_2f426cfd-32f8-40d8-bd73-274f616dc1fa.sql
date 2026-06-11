DROP POLICY IF EXISTS "Portfolio slots are publicly readable" ON public.portfolio_slots;
REVOKE SELECT ON public.portfolio_slots FROM anon, authenticated;