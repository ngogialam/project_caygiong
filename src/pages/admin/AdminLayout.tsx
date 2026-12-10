import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Package, Tags, ClipboardList, Star, Image as ImageIcon, Sprout, MessageSquareText } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const LINKS = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Sản phẩm', icon: Package, end: false },
  { to: '/admin/categories', label: 'Danh mục', icon: Tags, end: false },
  { to: '/admin/orders', label: 'Đơn hàng', icon: ClipboardList, end: false },
  { to: '/admin/reviews', label: 'Đánh giá', icon: Star, end: false },
  { to: '/admin/homepage', label: 'Banner trang chủ', icon: ImageIcon, end: false },
  { to: '/admin/new-products', label: 'Giống mới nhập vườn', icon: Sprout, end: false },
  { to: '/admin/leads', label: 'Yêu cầu tư vấn', icon: MessageSquareText, end: false },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) {
      setError(logoutError.message);
      setLoggingOut(false);
      return;
    }
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-stone-100 lg:flex">
      <aside className="flex w-full shrink-0 flex-col bg-green-950 text-white lg:min-h-screen lg:w-64">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div>
            <p className="font-serif text-lg font-bold">Vườn Cây Giống</p>
            <p className="mt-0.5 text-xs text-green-200">Quản trị cửa hàng</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg p-2 text-green-100 hover:bg-white/10 lg:hidden"
            aria-label="Đăng xuất"
          >
            <LogOut size={18} />
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-lime-400 text-green-950' : 'text-green-100 hover:bg-white/10'
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto hidden p-3 lg:block">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-green-100 hover:bg-white/10 disabled:opacity-60"
          >
            <LogOut size={18} /> {loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <Outlet />
      </main>
    </div>
  );
}
