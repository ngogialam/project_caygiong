import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProductCard from '@/components/ProductCard';
import { FALLBACK_CATEGORIES } from '@/lib/categories';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type Category as CategoryData, type Product } from '@/lib/supabase';

export default function Category() {
  const { slug } = useParams<{ slug: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<CategoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fallback = FALLBACK_CATEGORIES.find((item) => item.slug === slug);
  const fallbackTitle = fallback?.name ?? 'Danh mục';
  const title = category?.name ?? fallbackTitle;
  const description = category?.description ?? fallback?.description ?? 'Tất cả cây giống và cây cảnh đang có tại vườn.';

  useEffect(() => {
    let active = true;
    document.title = `${fallbackTitle} - Cây Giống Gỗ Quý`;
    setLoading(true);
    setError('');
    void (async () => {
      try {
        const [categoryResult, productResult] = await Promise.all([
          slug
            ? supabase.from('categories').select('*').eq('slug', slug).maybeSingle()
            : Promise.resolve({ data: null, error: null }),
          supabase.from('products').select('*').eq('category', slug ?? '').order('created_at', { ascending: false }),
        ]);
        if (!active) return;
        const errors = [categoryResult.error?.message, productResult.error?.message].filter(Boolean);
        if (errors.length) setError(errors.join(' '));
        setCategory(categoryResult.data);
        setProducts(productResult.data ?? []);
        document.title = `${categoryResult.data?.name ?? fallbackTitle} - Cây Giống Gỗ Quý`;
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError, 'Không tải được dữ liệu danh mục.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug, fallbackTitle]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="text-xs text-stone-500">
        <span>Trang chủ</span>
        <span className="mx-1.5">/</span>
        <span className="text-stone-800">{title}</span>
      </nav>
      <h1 className="mt-3 font-serif text-3xl font-bold text-stone-900 md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">{description}</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">Không tải được dữ liệu danh mục: {error}</p>}

      {loading ? (
        <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-stone-200" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="mt-12 text-center text-sm text-stone-500">Chưa có cây giống trong danh mục này.</p>
      ) : (
        <>
          <p className="mt-6 text-xs uppercase tracking-wider text-stone-500">
            Hiển thị {products.length} sản phẩm
          </p>
          <div className="mt-4 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
