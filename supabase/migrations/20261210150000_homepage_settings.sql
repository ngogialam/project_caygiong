CREATE TABLE IF NOT EXISTS public.homepage_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  hero_image_url text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.homepage_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.homepage_settings FROM anon, authenticated;
GRANT SELECT ON public.homepage_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.homepage_settings TO authenticated;

DROP POLICY IF EXISTS "Public can view homepage settings" ON public.homepage_settings;
CREATE POLICY "Public can view homepage settings"
ON public.homepage_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert homepage settings" ON public.homepage_settings;
CREATE POLICY "Admins can insert homepage settings"
ON public.homepage_settings FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update homepage settings" ON public.homepage_settings;
CREATE POLICY "Admins can update homepage settings"
ON public.homepage_settings FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

INSERT INTO public.homepage_settings (id, hero_image_url)
VALUES (
  true,
  'https://images.pexels.com/photos/11678841/pexels-photo-11678841.jpeg?auto=compress&cs=tinysrgb&w=1600'
)
ON CONFLICT (id) DO NOTHING;
