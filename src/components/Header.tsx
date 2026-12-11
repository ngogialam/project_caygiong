import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Phone, Search, ShoppingBag, TreeDeciduous, X } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { FALLBACK_CATEGORIES } from '@/lib/categories';
import { supabase, type Category } from '@/lib/supabase';

export default function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    setOpen(false);
    setSearchOpen(false);
    navigate(`/tim-kiem?q=${encodeURIComponent(query)}`);
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('sort_order')
          .order('name');
        if (!active) return;
        if (error) {
          console.error('Could not load navigation categories:', error.message);
        } else if (data?.length) {
          setCategories(data);
        }
      } catch (error) {
        console.error('Could not load navigation categories:', error);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const nav = [
    { label: 'Trang chủ', to: '/' },
    ...categories.map((category) => ({
      label: category.name,
      to: `/danh-muc/${category.slug}`,
    })),
    { label: 'Liên hệ', to: '/lien-he' },
  ];

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-green-900 text-green-50 text-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
          <p className="hidden sm:block">Giống chuẩn, cây khỏe – giao hàng toàn quốc</p>
          <p className="sm:hidden">Vườn Cây Giống</p>
          <a href="tel:0395606644" className="flex items-center gap-1.5 font-medium hover:text-lime-300 transition-colors">
            <Phone size={12} /> Hotline: 039 560 6644
          </a>
        </div>
      </div>
      <div
        className={`border-b border-stone-200 bg-white/95 backdrop-blur transition-shadow ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-700 text-white">
              <TreeDeciduous size={24} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-lg font-bold text-stone-900">Cây Giống Gỗ Quý</span>
              <span className="block text-[11px] uppercase tracking-widest text-green-700">Giống chuẩn cây khỏe</span>
            </span>
          </Link>

          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex">
            {nav.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-green-50 text-green-700'
                      : 'text-stone-700 hover:bg-green-50 hover:text-green-700'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((current) => !current)}
              aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Tìm kiếm sản phẩm'}
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition-colors hover:bg-green-50 hover:text-green-700"
            >
              {searchOpen ? <X size={20} /> : <Search size={20} />}
            </button>
            <Link
              to="/gio-hang"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition-colors hover:bg-green-50 hover:text-green-700"
              aria-label="Giỏ hàng"
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-700 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </Link>
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full text-stone-700 hover:bg-green-50 xl:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="border-t border-stone-100 bg-white px-4 py-2 xl:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="block whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-green-50 hover:text-green-700"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      {searchOpen && (
        <div className="absolute left-0 right-0 top-full border-b border-stone-200 bg-white shadow-lg">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-4">
            <label htmlFor="site-product-search" className="sr-only">Tìm sản phẩm</label>
            <input
              id="site-product-search"
              type="search"
              autoFocus
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Nhập tên cây giống bạn cần tìm..."
              className="min-w-0 flex-1 rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
            <button
              type="submit"
              disabled={!searchTerm.trim()}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-50"
            >
              <Search size={17} /> Tìm
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
