CREATE TABLE public.portfolio_publications (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  projects jsonb NOT NULL DEFAULT '[]'::jsonb,
  published_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT ALL ON public.portfolio_publications TO service_role;

ALTER TABLE public.portfolio_publications ENABLE ROW LEVEL SECURITY;

INSERT INTO public.portfolio_publications (id, projects)
SELECT true, COALESCE(
  jsonb_agg(
    jsonb_build_object(
      'id', id,
      'orientation', orientation,
      'position', position,
      'title', title,
      'description', description,
      'tag', tag,
      'tools_used', tools_used,
      'video_url', video_url,
      'storage_path', storage_path,
      'thumbnail_path', thumbnail_path,
      'featured', featured,
      'updated_at', updated_at
    ) ORDER BY featured DESC, position ASC
  ),
  '[]'::jsonb
)
FROM public.portfolio_slots;

CREATE OR REPLACE FUNCTION public.set_portfolio_publications_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_portfolio_publications_updated_at
BEFORE UPDATE ON public.portfolio_publications
FOR EACH ROW
EXECUTE FUNCTION public.set_portfolio_publications_updated_at();