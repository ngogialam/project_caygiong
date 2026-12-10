import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatVnd } from '@/lib/cart';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type Order, type OrderStatus } from '@/lib/supabase';

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Mới',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  new: 'bg-blue-50 text-blue-700',
  confirmed: 'bg-amber-50 text-amber-700',
  shipping: 'bg-violet-50 text-violet-700',
  completed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    setError('');
    try {
      const { data, error: loadError } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });
      if (loadError) throw loadError;
      setOrders((data ?? []) as Order[]);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Không tải được đơn hàng.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  async function updateStatus(order: Order, status: OrderStatus) {
    setUpdating(order.id);
    setError('');
    try {
      const { error: updateError } = await supabase
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', order.id);
      if (updateError) throw updateError;
      await loadOrders();
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'Không cập nhật được trạng thái đơn.'));
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Bán hàng</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Đơn hàng</h1>
        </div>
        <button type="button" onClick={() => void loadOrders()} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:border-green-600 hover:text-green-700">Làm mới</button>
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải đơn hàng...</p>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="font-medium text-stone-700">Chưa có đơn hàng.</p>
          <p className="mt-1 text-sm text-stone-500">Đơn mới đặt từ giỏ hàng sẽ xuất hiện tại đây.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => {
            const isExpanded = expanded === order.id;
            return (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <div className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
                  <button type="button" onClick={() => setExpanded(isExpanded ? null : order.id)} className="flex min-w-0 items-center gap-3 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-800">{order.customer_name.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-stone-900">{order.customer_name}</span>
                      <span className="mt-0.5 block text-xs text-stone-500">{order.phone} · {new Date(order.created_at).toLocaleString('vi-VN')}</span>
                    </span>
                    {isExpanded ? <ChevronUp size={17} className="ml-auto shrink-0 text-stone-400" /> : <ChevronDown size={17} className="ml-auto shrink-0 text-stone-400" />}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                    <span className="font-bold text-green-800">{formatVnd(order.subtotal)}</span>
                    <select
                      aria-label={`Trạng thái đơn của ${order.customer_name}`}
                      value={order.status}
                      disabled={updating === order.id}
                      onChange={(event) => void updateStatus(order, event.target.value as OrderStatus)}
                      className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none ring-1 ring-inset ring-black/5 disabled:opacity-60 ${STATUS_STYLES[order.status]}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-stone-100 bg-stone-50 px-5 py-4">
                    <div className="grid gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <p className="font-medium text-stone-800">Địa chỉ giao hàng</p>
                        <p className="mt-1 text-stone-600">{order.shipping_address}</p>
                        {order.note && <p className="mt-2 text-stone-500">Ghi chú: {order.note}</p>}
                      </div>
                      <div>
                        <p className="font-medium text-stone-800">Sản phẩm</p>
                        <ul className="mt-1 space-y-1.5">
                          {order.order_items.map((item) => (
                            <li key={item.id} className="flex justify-between gap-4 text-stone-600">
                              <span>{item.product_name}{item.size ? ` (${item.size})` : ''} × {item.quantity}</span>
                              <span className="shrink-0">{formatVnd(item.line_total)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <p className="mt-4 break-all text-[11px] text-stone-400">Mã đơn: {order.id}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
