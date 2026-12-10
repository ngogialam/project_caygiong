INSERT INTO public.categories (name, slug, description)
VALUES
  ('Hoàng đàn tuyết Lạng Sơn', 'hoang-dan-tuyet', 'Cây hoàng đàn tuyết giống chuẩn Lạng Sơn.'),
  ('Trầm hương ghép', 'tram-huong-ghep', 'Cây trầm hương ghép khỏe, đúng giống.'),
  ('Cây công trình', 'cay-cong-trinh', 'Cây xanh phù hợp công trình và nhiều không gian.'),
  ('Cây dược liệu', 'cay-duoc-lieu', 'Các giống cây dược liệu được tuyển chọn.')
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    description = EXCLUDED.description,
    updated_at = now();

UPDATE public.products
SET category = 'hoang-dan-tuyet'
WHERE category IN ('cay-an-trai', 'cay-canh');

UPDATE public.products
SET category = 'tram-huong-ghep'
WHERE category = 'cay-rau-cay';

DELETE FROM public.categories
WHERE slug IN ('cay-an-trai', 'cay-rau-cay', 'cay-canh');
