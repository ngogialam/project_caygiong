CREATE TABLE IF NOT EXISTS public.homepage_new_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL UNIQUE REFERENCES public.products (id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.homepage_new_products ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.homepage_new_products FROM anon, authenticated;
GRANT SELECT ON public.homepage_new_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.homepage_new_products TO authenticated;

DROP POLICY IF EXISTS "Public can view active homepage new products" ON public.homepage_new_products;
CREATE POLICY "Public can view active homepage new products"
ON public.homepage_new_products FOR SELECT
TO anon, authenticated
USING (is_active);

DROP POLICY IF EXISTS "Admins can view all homepage new products" ON public.homepage_new_products;
CREATE POLICY "Admins can view all homepage new products"
ON public.homepage_new_products FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert homepage new products" ON public.homepage_new_products;
CREATE POLICY "Admins can insert homepage new products"
ON public.homepage_new_products FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update homepage new products" ON public.homepage_new_products;
CREATE POLICY "Admins can update homepage new products"
ON public.homepage_new_products FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete homepage new products" ON public.homepage_new_products;
CREATE POLICY "Admins can delete homepage new products"
ON public.homepage_new_products FOR DELETE
TO authenticated
USING (public.is_admin());

INSERT INTO public.homepage_new_products (product_id, sort_order)
SELECT id, row_number() OVER (ORDER BY created_at DESC, id) - 1
FROM (
  SELECT id, created_at
  FROM public.products
  ORDER BY created_at DESC, id
  LIMIT 8
) AS newest_products
ON CONFLICT (product_id) DO NOTHING;
