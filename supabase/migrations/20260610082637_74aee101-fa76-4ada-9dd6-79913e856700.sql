
CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  project_type text NOT NULL,
  description text NOT NULL,
  budget text NOT NULL,
  contact_method text NOT NULL,
  contact_info text NOT NULL,
  instagram_username text,
  email_sent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.contact_submissions TO service_role;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- No public policies: only service_role (server endpoints) can read/write.
CREATE INDEX contact_submissions_created_at_idx ON public.contact_submissions (created_at DESC);
