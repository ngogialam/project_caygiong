import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet } from 'react-router-dom';
import { getErrorMessage } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

type GuardState = 'checking' | 'allowed' | 'signed-out' | 'denied' | 'error';

export default function AdminGuard() {
  const [state, setState] = useState<GuardState>('checking');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (!active) return;
        if (sessionError) throw sessionError;
        if (!sessionData.session) {
          setState('signed-out');
          return;
        }

        const { data: isAdmin, error: accessError } = await supabase.rpc('is_admin');
        if (!active) return;
        if (accessError) throw accessError;
        setState(isAdmin ? 'allowed' : 'denied');
      } catch (accessError) {
        if (!active) return;
        setMessage(getErrorMessage(accessError, 'Đã xảy ra lỗi khi kiểm tra quyền truy cập.'));
        setState('error');
      }
    }

    void checkAccess();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && active) setState('signed-out');
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  if (state === 'checking') {
    return <div className="grid min-h-screen place-items-center text-sm text-stone-500">Đang kiểm tra quyền truy cập...</div>;
  }
  if (state === 'signed-out') return <Navigate to="/admin/login" replace />;
  if (state === 'denied') {
    return (
      <div className="grid min-h-screen place-items-center bg-stone-50 px-4">
        <div className="max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <h1 className="font-serif text-2xl font-bold text-stone-900">Tài khoản chưa có quyền quản trị</h1>
          <p className="mt-3 text-sm text-stone-600">Hãy thêm tài khoản vào danh sách admin trong Supabase rồi đăng nhập lại.</p>
          <Link to="/admin/login" className="mt-6 inline-block text-sm font-semibold text-green-700 hover:underline">
            Quay lại đăng nhập
          </Link>
        </div>
      </div>
    );
  }
  if (state === 'error') {
    return (
      <div className="grid min-h-screen place-items-center bg-stone-50 px-4">
        <div className="max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center">
          <h1 className="font-serif text-2xl font-bold text-stone-900">Không kiểm tra được quyền admin</h1>
          <p className="mt-3 break-words text-sm text-red-700">{message}</p>
          <p className="mt-3 text-sm text-stone-600">Hãy chạy migration quản trị trên Supabase rồi tải lại trang.</p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
