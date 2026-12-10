CREATE TABLE IF NOT EXISTS public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products (id) ON DELETE CASCADE,
  customer_name text NOT NULL CHECK (length(trim(customer_name)) BETWEEN 2 AND 100),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL CHECK (length(trim(comment)) BETWEEN 3 AND 2000),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.product_reviews TO anon, authenticated;
GRANT UPDATE, DELETE ON public.product_reviews TO authenticated;

DROP POLICY IF EXISTS "Public can view approved product reviews" ON public.product_reviews;
CREATE POLICY "Public can view approved product reviews"
ON public.product_reviews FOR SELECT
TO anon, authenticated
USING (status = 'approved');

DROP POLICY IF EXISTS "Public can submit pending product reviews" ON public.product_reviews;
CREATE POLICY "Public can submit pending product reviews"
ON public.product_reviews FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "Admins can view all product reviews" ON public.product_reviews;
CREATE POLICY "Admins can view all product reviews"
ON public.product_reviews FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert product reviews" ON public.product_reviews;
CREATE POLICY "Admins can insert product reviews"
ON public.product_reviews FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update product reviews" ON public.product_reviews;
CREATE POLICY "Admins can update product reviews"
ON public.product_reviews FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete product reviews" ON public.product_reviews;
CREATE POLICY "Admins can delete product reviews"
ON public.product_reviews FOR DELETE
TO authenticated
USING (public.is_admin());

CREATE INDEX IF NOT EXISTS product_reviews_product_status_created_idx
ON public.product_reviews (product_id, status, created_at DESC);
