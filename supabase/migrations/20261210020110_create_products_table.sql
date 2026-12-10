/*
# Create products table for wooden bracelet store (single-tenant, no auth)

1. New Tables
- `products`
  - `id` (uuid, primary key)
  - `name` (text, not null) - product display name
  - `slug` (text, unique, not null) - URL identifier
  - `category` (text, not null) - category slug, e.g. "vong-go-hoang-dan"
  - `description` (text, not null) - long description
  - `price` (integer, not null) - price in VND
  - `old_price` (integer, nullable) - original price when on sale
  - `sizes` (text[], not null) - available bead sizes, e.g. {8mm,10mm}
  - `images` (text[], not null) - product image URLs
  - `featured` (boolean, default false) - shown on homepage
  - `in_stock` (boolean, default true)
  - `created_at` (timestamp)

2. Security
- Enable RLS on `products`.
- Grant SELECT, INSERT, UPDATE, DELETE to anon + authenticated (no sign-in in this app, catalog is publicly managed data).
- SELECT is public; writes allowed so the owner can add products from the app without an account.

3. Notes
- Single-tenant, intentionally shared catalog data, hence USING (true) policies scoped TO anon, authenticated.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text NOT NULL DEFAULT 'vong-go-hoang-dan',
  description text NOT NULL DEFAULT '',
  price integer NOT NULL,
  old_price integer,
  sizes text[] NOT NULL DEFAULT '{}',
  images text[] NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  in_stock boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;

DROP POLICY IF EXISTS "Public can view products" ON products;
CREATE POLICY "Public can view products" ON products
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can insert products" ON products;
CREATE POLICY "Anyone can insert products" ON products
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update products" ON products;
CREATE POLICY "Anyone can update products" ON products
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete products" ON products;
CREATE POLICY "Anyone can delete products" ON products
FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);