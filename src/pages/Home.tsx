import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Leaf, Sprout, Truck } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { FALLBACK_CATEGORIES, getCategoryImage } from '@/lib/categories';
import { getErrorMessage } from '@/lib/errors';
import { DEFAULT_HERO_IMAGE } from '@/lib/homepage';
import { supabase, type Category, type Product } from '@/lib/supabase';

const BENEFITS = [
  { icon: BadgeCheck, title: 'Đúng giống 100%', desc: 'Gốc ghép chuẩn từ cây mẹ cho trái, có nhãn giống' },
  { icon: Sprout, title: 'Cây khỏe sạch bệnh', desc: 'Cây con được tuyển chọn, không vàng lá, còi cọc' },
  { icon: Truck, title: 'Giao hàng toàn quốc', desc: 'Đóng bầu cẩn thận, cây tươi tốt khi đến tay' },
  { icon: Leaf, title: 'Hỗ trợ kỹ thuật', desc: 'Hướng dẫn trồng & chăm sóc trọn đời cây' },
];

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [latest, setLatest] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryError, setCategoryError] = useState('');
  const [productError, setProductError] = useState('');

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('homepage_settings')
          .select('hero_image_url')
          .eq('id', true)
          .maybeSingle();
        if (error) throw error;
        if (active) setHeroImage(data?.hero_image_url || DEFAULT_HERO_IMAGE);
      } catch (loadError) {
        console.error('Could not load homepage hero image:', loadError);
        if (active) setHeroImage(DEFAULT_HERO_IMAGE);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = 'Cây Giống Gỗ Quý | Cây giống gỗ quý, cây công trình, cây dược liệu';
    void (async () => {
      try {
        const [f, l, c, newProducts] = await Promise.all([
          supabase.from('products').select('*').eq('featured', true).order('created_at'),
          supabase.from('products').select('*').order('created_at', { ascending: false }).limit(8),
          supabase.from('categories').select('*').order('sort_order').order('name'),
          supabase
            .from('homepage_new_products')
            .select('product_id')
            .eq('is_active', true)
            .order('sort_order')
            .limit(8),
        ]);
        const firstProductError = f.error ?? l.error;
        if (firstProductError) setProductError(firstProductError.message);
        if (c.error) {
          setCategoryError(c.error.message);
          setCategories(FALLBACK_CATEGORIES);
        } else {
          setCategories(c.data?.length ? c.data : FALLBACK_CATEGORIES);
        }
        if (newProducts.error) {
          console.error('Could not load curated homepage products:', newProducts.error.message);
          setLatest(l.data ?? []);
        } else if (newProducts.data?.length) {
          const selectedProducts = await supabase
            .from('products')
            .select('*')
            .in('id', newProducts.data.map((entry) => entry.product_id));
          if (selectedProducts.error) {
            console.error('Could not load selected homepage products:', selectedProducts.error.message);
            setLatest(l.data ?? []);
          } else {
            const productsById = new Map<string, Product>();
            for (const product of selectedProducts.data ?? []) {
              productsById.set(product.id, product);
            }
            const curatedProducts: Product[] = [];
            for (const entry of newProducts.data) {
              const product = productsById.get(entry.product_id);
              if (product) curatedProducts.push(product);
            }
            setLatest(curatedProducts);
          }
        } else {
          setLatest([]);
        }
        setFeatured(f.data ?? []);
      } catch (loadError) {
        const message = getErrorMessage(loadError, 'Không tải được dữ liệu cửa hàng.');
        setProductError(message);
        setCategoryError(message);
        setCategories(FALLBACK_CATEGORIES);
      } finally {
        setCategoriesLoading(false);
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-green-950">
        {heroImage && (
          <img
            src={heroImage}
            alt="Cây giống"
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}
        <div className="relative mx-auto flex max-w-6xl flex-col items-start px-4 py-24 md:py-36">
          <span className="rounded-full border border-lime-400/50 bg-lime-400/10 px-4 py-1 text-xs font-medium uppercase tracking-widest text-lime-300">
            Vườn ươm giống chuẩn
          </span>
          <h1 className="mt-5 max-w-2xl font-serif text-4xl font-bold leading-tight text-green-50 md:text-6xl">
            Cây giống chuẩn – xanh vườn, đẹp cảnh quan
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-green-100/90 md:text-lg">
            Chuyên cung cấp hoàng đàn tuyết Lạng Sơn, trầm hương ghép, cây công trình và cây dược liệu.
            Cây giống khỏe, đúng giống, giao bầu đất nguyên vẹn tới tận nhà.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/danh-muc/hoang-dan-tuyet"
              className="rounded-full bg-lime-500 px-7 py-3 text-sm font-semibold text-green-950 transition-colors hover:bg-lime-400"
            >
              Mua cây giống
            </Link>
            <Link
              to="/gioi-thieu"
              className="rounded-full border border-green-300/50 px-7 py-3 text-sm font-semibold text-green-50 transition-colors hover:border-lime-400 hover:text-lime-300"
            >
              Về vườn ươm
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-stone-900">{title}</p>
                <p className="mt-0.5 text-xs leading-snug text-stone-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Danh mục</p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">Bạn muốn trồng gì hôm nay?</h2>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categoriesLoading
            ? [...Array(4)].map((_, index) => (
              <div key={index} className="aspect-[4/3] animate-pulse rounded-2xl bg-stone-200" />
            ))
            : categories.map((c) => (
            <Link
              key={c.id}
              to={`/danh-muc/${c.slug}`}
              className="group relative overflow-hidden rounded-2xl"
            >
              <img
                src={getCategoryImage(c)}
                alt={c.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-green-950/85 via-green-950/30 to-transparent" />
              <div className="absolute bottom-0 left-0 p-5">
                <p className="font-serif text-xl font-bold text-white">{c.name}</p>
                <p className="mt-1 text-xs text-green-100">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
        {categoryError && <p role="alert" className="mt-4 text-xs text-amber-700">Không tải được danh mục từ database: {categoryError}</p>}
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Bán chạy</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">Giống được ưa chuộng</h2>
          </div>
          <Link to="/danh-muc/hoang-dan-tuyet" className="text-sm font-medium text-green-700 hover:text-green-800">
            Xem tất cả →
          </Link>
        </div>
        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-stone-200" />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
            {featured.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
        {productError && <p role="alert" className="mt-4 text-sm text-red-700">Không tải được sản phẩm: {productError}</p>}
      </section>

      {/* Banner */}
      <section className="bg-green-50">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl font-bold leading-snug text-stone-900">
              Cây bầu đất nguyên vẹn – cây lên xanh tốt ngay
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 md:text-base">
              Mỗi cây giống được đóng bầu cẩn thận, bọc mút chống sốc khi vận chuyển. Cây đến tay vẫn tươi,
              rễ khỏe, tỷ lệ sống gần như tuyệt đối. Nếu cây chết trong 7 ngày đầu do vận chuyển, chúng tôi
              gửi cây thay thế miễn phí.
            </p>
            <Link
              to="/gioi-thieu"
              className="mt-6 inline-block rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-600"
            >
              Tìm hiểu thêm
            </Link>
          </div>
          <img
            src="/nursery-seedlings.jpg"
            alt="Vườn ươm cây giống đóng bầu"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lg"
          />
        </div>
      </section>

      {/* Latest */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Mới về</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-stone-900">Giống mới nhập vườn</h2>
          </div>
          <Link to="/danh-muc/hoang-dan-tuyet" className="text-sm font-medium text-green-700 hover:text-green-800">
            Xem tất cả →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {latest.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {productError && <p role="alert" className="mt-4 text-sm text-red-700">Không tải được sản phẩm: {productError}</p>}
      </section>
    </div>
  );
}
