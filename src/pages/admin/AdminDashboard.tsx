import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Package, Star, Tags } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

interface Counts {
  products: number;
  categories: number;
  orders: number;
  reviews: number;
}

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCounts() {
      try {
        const [products, categories, orders, reviews] = await Promise.all([
          supabase.from('products').select('id', { count: 'exact', head: true }),
          supabase.from('categories').select('id', { count: 'exact', head: true }),
          supabase.from('orders').select('id', { count: 'exact', head: true }),
          supabase.from('product_reviews').select('id', { count: 'exact', head: true }),
        ]);
        const firstError = products.error ?? categories.error ?? orders.error ?? reviews.error;
        if (firstError) throw firstError;
        setCounts({
          products: products.count ?? 0,
          categories: categories.count ?? 0,
          orders: orders.count ?? 0,
          reviews: reviews.count ?? 0,
        });
      } catch (loadError) {
        setError(getErrorMessage(loadError, 'Không tải được số liệu tổng quan.'));
      }
    }

    void loadCounts();
  }, []);

  const cards = [
    { label: 'Sản phẩm', count: counts?.products, to: '/admin/products', icon: Package },
    { label: 'Danh mục', count: counts?.categories, to: '/admin/categories', icon: Tags },
    { label: 'Đơn hàng', count: counts?.orders, to: '/admin/orders', icon: ClipboardList },
    { label: 'Đánh giá', count: counts?.reviews, to: '/admin/reviews', icon: Star },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Quản trị</p>
      <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Tổng quan</h1>
      <p className="mt-2 text-sm text-stone-600">Quản lý nội dung và hoạt động cửa hàng của bạn.</p>

      {error && <p role="alert" className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, count, to, icon: Icon }) => (
          <Link key={to} to={to} className="rounded-2xl border border-stone-200 bg-white p-6 transition-shadow hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-800">
              <Icon size={21} />
            </span>
            <p className="mt-5 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-bold text-stone-900">{count ?? '—'}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="font-serif text-xl font-bold text-stone-900">Bắt đầu quản lý</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Thêm danh mục trước, sau đó tạo sản phẩm và tải ảnh lên thư viện của cửa hàng. Đơn hàng khách gửi từ giỏ hàng sẽ xuất hiện trong mục Đơn hàng.
        </p>
      </div>
    </div>
  );
}
