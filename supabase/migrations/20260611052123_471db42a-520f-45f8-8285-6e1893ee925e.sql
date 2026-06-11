
ALTER TABLE public.portfolio_slots
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS thumbnail_path text;

ALTER TABLE public.portfolio_slots
  ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
