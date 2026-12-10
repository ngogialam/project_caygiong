INSERT INTO public.categories (name, slug, description, image_url, sort_order)
SELECT
  'Cây gỗ quý',
  'cay-go-quy',
  'Các giống cây gỗ quý được tuyển chọn.',
  'https://images.pexels.com/photos/11678841/pexels-photo-11678841.jpeg?auto=compress&cs=tinysrgb&w=940',
  coalesce(max(sort_order), 0) + 1
FROM public.categories
ON CONFLICT (slug) DO NOTHING;
