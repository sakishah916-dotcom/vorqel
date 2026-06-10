
CREATE TABLE public.portfolio_slots (
  id TEXT PRIMARY KEY,
  orientation TEXT NOT NULL CHECK (orientation IN ('vertical','horizontal')),
  position INT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  tag TEXT NOT NULL DEFAULT '',
  video_url TEXT,
  storage_path TEXT,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT ON public.portfolio_slots TO anon;
GRANT SELECT ON public.portfolio_slots TO authenticated;
GRANT ALL ON public.portfolio_slots TO service_role;

ALTER TABLE public.portfolio_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Portfolio slots are publicly readable"
  ON public.portfolio_slots FOR SELECT
  USING (true);

INSERT INTO public.portfolio_slots (id, orientation, position, title, description, tag) VALUES
  ('v1', 'vertical', 1, 'Short-Form Edit 01', 'Fast-paced vertical edit built around a single retention hook.', 'Short Form'),
  ('v2', 'vertical', 2, 'Creator Reel 02', 'Psychology-driven pacing for sustained viewer attention.', 'Reels'),
  ('v3', 'vertical', 3, 'Motion Story 03', 'Typography motion blended with narrative voiceover.', 'Motion'),
  ('h1', 'horizontal', 1, 'Brand Story 04', 'Long-form narrative edit with motion graphics and color treatment.', 'Long Form'),
  ('h2', 'horizontal', 2, 'Motion Reel 05', 'Animated identity sequence designed for product launch.', 'Reel');
