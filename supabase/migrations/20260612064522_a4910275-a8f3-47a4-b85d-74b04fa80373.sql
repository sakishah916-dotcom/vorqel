ALTER TABLE public.contact_submissions ADD COLUMN IF NOT EXISTS project_goal text;
ALTER TABLE public.portfolio_slots ADD COLUMN IF NOT EXISTS tools_used text[] NOT NULL DEFAULT '{}'::text[];