CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_users FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

DO $$
DECLARE
  existing_policy record;
BEGIN
  FOR existing_policy IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'products'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.products', existing_policy.policyname);
  END LOOP;
END;
$$;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_price_nonnegative;
ALTER TABLE public.products ADD CONSTRAINT products_price_nonnegative CHECK (price >= 0);
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_old_price_nonnegative;
ALTER TABLE public.products ADD CONSTRAINT products_old_price_nonnegative CHECK (old_price IS NULL OR old_price >= 0);
REVOKE INSERT, UPDATE, DELETE ON public.products FROM anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;

CREATE POLICY "Public can view products"
ON public.products FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE
TO authenticated
USING (public.is_admin());

CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;

DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories"
ON public.categories FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert categories" ON public.categories;
CREATE POLICY "Admins can insert categories"
ON public.categories FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON public.categories;
CREATE POLICY "Admins can update categories"
ON public.categories FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete categories" ON public.categories;
CREATE POLICY "Admins can delete categories"
ON public.categories FOR DELETE
TO authenticated
USING (public.is_admin());

INSERT INTO public.categories (name, slug, description)
VALUES
  ('Hoàng đàn tuyết Lạng Sơn', 'hoang-dan-tuyet', 'Cây hoàng đàn tuyết giống chuẩn Lạng Sơn.'),
  ('Trầm hương ghép', 'tram-huong-ghep', 'Cây trầm hương ghép khỏe, đúng giống.'),
  ('Cây công trình', 'cay-cong-trinh', 'Cây xanh phù hợp công trình và nhiều không gian.'),
  ('Cây dược liệu', 'cay-duoc-lieu', 'Các giống cây dược liệu được tuyển chọn.')
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  shipping_address text NOT NULL,
  note text NOT NULL DEFAULT '',
  subtotal bigint NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'confirmed', 'shipping', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders (id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products (id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_slug text NOT NULL,
  size text NOT NULL DEFAULT '',
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price integer NOT NULL CHECK (unit_price >= 0),
  line_total bigint NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.orders, public.order_items FROM anon, authenticated;
GRANT SELECT, UPDATE ON public.orders TO authenticated;
GRANT SELECT ON public.order_items TO authenticated;

DROP POLICY IF EXISTS "Admins can view orders" ON public.orders;
CREATE POLICY "Admins can view orders"
ON public.orders FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
CREATE POLICY "Admins can update orders"
ON public.orders FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can view order items" ON public.order_items;
CREATE POLICY "Admins can view order items"
ON public.order_items FOR SELECT
TO authenticated
USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.create_order(
  p_customer_name text,
  p_phone text,
  p_shipping_address text,
  p_note text,
  p_items jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order_id uuid;
  v_item jsonb;
  v_product public.products%ROWTYPE;
  v_product_id uuid;
  v_size text;
  v_quantity integer;
  v_subtotal bigint := 0;
BEGIN
  IF length(trim(coalesce(p_customer_name, ''))) NOT BETWEEN 2 AND 120 THEN
    RAISE EXCEPTION 'Tên người nhận phải có từ 2 đến 120 ký tự.';
  END IF;
  IF length(trim(coalesce(p_phone, ''))) NOT BETWEEN 8 AND 30 THEN
    RAISE EXCEPTION 'Số điện thoại không hợp lệ.';
  END IF;
  IF length(trim(coalesce(p_shipping_address, ''))) NOT BETWEEN 5 AND 500 THEN
    RAISE EXCEPTION 'Địa chỉ giao hàng phải có từ 5 đến 500 ký tự.';
  END IF;
  IF length(coalesce(p_note, '')) > 1000 THEN
    RAISE EXCEPTION 'Ghi chú không được dài quá 1000 ký tự.';
  END IF;
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Đơn hàng phải có danh sách sản phẩm hợp lệ.';
  END IF;
  IF jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'Đơn hàng phải có từ 1 đến 50 sản phẩm.';
  END IF;

  INSERT INTO public.orders (customer_name, phone, shipping_address, note)
  VALUES (trim(p_customer_name), trim(p_phone), trim(p_shipping_address), coalesce(p_note, ''))
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    BEGIN
      v_product_id := (v_item ->> 'product_id')::uuid;
    EXCEPTION WHEN invalid_text_representation THEN
      RAISE EXCEPTION 'Sản phẩm trong giỏ hàng không hợp lệ.';
    END;

    BEGIN
      v_quantity := (v_item ->> 'quantity')::integer;
    EXCEPTION WHEN invalid_text_representation OR numeric_value_out_of_range THEN
      RAISE EXCEPTION 'Số lượng sản phẩm không hợp lệ.';
    END;
    IF v_quantity IS NULL OR v_quantity NOT BETWEEN 1 AND 1000 THEN
      RAISE EXCEPTION 'Số lượng mỗi sản phẩm phải từ 1 đến 1000.';
    END IF;

    v_size := trim(coalesce(v_item ->> 'size', ''));
    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_product_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Một sản phẩm trong giỏ hàng không còn tồn tại.';
    END IF;
    IF NOT v_product.in_stock THEN
      RAISE EXCEPTION 'Sản phẩm "%" hiện đã hết hàng.', v_product.name;
    END IF;
    IF cardinality(v_product.sizes) > 0
      AND NOT (v_size = ANY(v_product.sizes)) THEN
      RAISE EXCEPTION 'Kích cỡ của sản phẩm "%" không hợp lệ.', v_product.name;
    END IF;

    INSERT INTO public.order_items (
      order_id, product_id, product_name, product_slug, size,
      quantity, unit_price, line_total
    )
    VALUES (
      v_order_id, v_product.id, v_product.name, v_product.slug, v_size,
      v_quantity, v_product.price, v_product.price::bigint * v_quantity
    );
    v_subtotal := v_subtotal + v_product.price::bigint * v_quantity;
  END LOOP;

  UPDATE public.orders
  SET subtotal = v_subtotal, updated_at = now()
  WHERE id = v_order_id;

  RETURN v_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_order(text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(text, text, text, text, jsonb) TO anon, authenticated;

INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin())
WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin());

-- Create an account in Supabase Auth, then allowlist its UUID:
-- INSERT INTO public.admin_users (user_id) VALUES ('<auth-user-uuid>');
