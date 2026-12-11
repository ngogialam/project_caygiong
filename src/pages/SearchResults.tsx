import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '@/components/ProductCard';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type Product } from '@/lib/supabase';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q')?.trim() ?? '';
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    document.title = query
      ? `Tìm "${query}" | Cây Giống Gỗ Quý`
      : 'Tìm kiếm sản phẩm | Cây Giống Gỗ Quý';
    setError('');

    const safeQuery = query
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!safeQuery) {
      setProducts([]);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    void (async () => {
      try {
        const pattern = `%${safeQuery}%`;
        const { data, error: searchError } = await supabase
          .from('products')
          .select('*')
          .or(`name.ilike.${pattern},slug.ilike.${pattern},description.ilike.${pattern},category.ilike.${pattern}`)
          .order('name')
          .limit(100);
        if (searchError) throw searchError;
        if (active) setProducts(data ?? []);
      } catch (searchError) {
        if (active) {
          setProducts([]);
          setError(getErrorMessage(searchError, 'Không tìm kiếm được sản phẩm.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [query]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Tìm kiếm</p>
      <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">
        {query ? `Kết quả cho “${query}”` : 'Tìm sản phẩm cây giống'}
      </h1>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="aspect-square animate-pulse rounded-xl bg-stone-200" />
          ))}
        </div>
      ) : !query ? (
        <p className="mt-5 text-sm text-stone-600">Nhập tên cây giống vào ô tìm kiếm phía trên.</p>
      ) : !error && products.length === 0 ? (
        <p className="mt-5 rounded-xl bg-white p-6 text-sm text-stone-600">
          Chưa tìm thấy sản phẩm phù hợp. Hãy thử từ khóa khác.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </section>
  );
}
