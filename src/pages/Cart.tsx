import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { formatVnd, useCart } from '@/lib/cart';
import { supabase } from '@/lib/supabase';

export default function Cart() {
  const { items, remove, setQty, clear, total } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  async function handleOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const { data, error: orderError } = await supabase.rpc('create_order', {
        p_customer_name: customerName,
        p_phone: phone,
        p_shipping_address: address,
        p_note: note,
        p_items: items.map((item) => ({
          product_id: item.product.id,
          size: item.size,
          quantity: item.qty,
        })),
      });
      if (orderError) throw orderError;
      if (typeof data !== 'string') throw new Error('Không nhận được mã đơn hàng từ hệ thống.');

      setOrderId(data);
      clear();
      setCheckoutOpen(false);
    } catch (orderError) {
      setError(orderError instanceof Error ? orderError.message : 'Không thể tạo đơn hàng.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="font-serif text-3xl font-bold text-stone-900">Giỏ hàng</h1>

      {orderId ? (
        <div className="mt-12 rounded-2xl border border-green-200 bg-green-50 px-6 py-12 text-center">
          <p className="font-serif text-2xl font-bold text-green-900">Đặt hàng thành công</p>
          <p className="mt-3 text-sm text-green-800">Mã đơn của bạn: <span className="font-semibold">{orderId}</span></p>
          <p className="mt-2 text-sm text-green-800">Vườn sẽ gọi xác nhận đơn hàng và phí giao hàng.</p>
          <Link to="/" className="mt-6 inline-block rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-600">Tiếp tục mua sắm</Link>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-12 flex flex-col items-center rounded-2xl border border-dashed border-stone-300 py-16">
          <ShoppingBag size={44} className="text-stone-300" />
          <p className="mt-4 text-sm text-stone-500">Chưa có cây giống nào trong giỏ hàng.</p>
          <Link
            to="/danh-muc/hoang-dan-tuyet"
            className="mt-6 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-600"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
            {items.map((it) => (
              <div key={`${it.product.slug}-${it.size}`} className="flex gap-4 p-4">
                <Link
                  to={`/san-pham/${it.product.slug}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-stone-100"
                >
                  <img src={it.product.images[0]} alt={it.product.name} className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/san-pham/${it.product.slug}`}
                    className="line-clamp-2 text-sm font-medium text-stone-800 hover:text-green-700"
                  >
                    {it.product.name}
                  </Link>
                  <p className="mt-1 text-xs text-stone-500">Kích cỡ: {it.size}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-stone-300">
                      <button
                        onClick={() => setQty(it.product.slug, it.size, it.qty - 1)}
                        className="flex h-8 w-8 items-center justify-center text-stone-600 hover:text-green-700"
                        aria-label="Giảm"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{it.qty}</span>
                      <button
                        onClick={() => setQty(it.product.slug, it.size, it.qty + 1)}
                        className="flex h-8 w-8 items-center justify-center text-stone-600 hover:text-green-700"
                        aria-label="Tăng"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-green-800">
                      {formatVnd(it.product.price * it.qty)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => remove(it.product.slug, it.size)}
                  className="self-start text-stone-400 transition-colors hover:text-red-600"
                  aria-label="Xóa"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-stone-200 bg-stone-50 p-6">
            <h2 className="font-serif text-lg font-bold text-stone-900">Tổng đơn hàng</h2>
            <div className="mt-4 flex justify-between text-sm text-stone-600">
              <span>Tạm tính</span>
              <span>{formatVnd(total)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-stone-600">
              <span>Phí vận chuyển</span>
              <span>Tính khi gọi xác nhận</span>
            </div>
            <div className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-base font-bold text-stone-900">
              <span>Tổng cộng</span>
              <span className="text-green-800">{formatVnd(total)}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setError('');
                setCheckoutOpen((open) => !open);
              }}
              className="mt-6 block w-full rounded-full bg-green-700 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-green-600"
            >
              {checkoutOpen ? 'Đóng form đặt hàng' : 'Đặt hàng'}
            </button>
            {checkoutOpen && (
              <form onSubmit={handleOrder} className="mt-4 space-y-3 border-t border-stone-200 pt-4">
                <label className="block text-xs font-medium text-stone-700">
                  Họ tên người nhận *
                  <input required minLength={2} maxLength={120} value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-600" />
                </label>
                <label className="block text-xs font-medium text-stone-700">
                  Số điện thoại *
                  <input required minLength={8} maxLength={30} type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-600" />
                </label>
                <label className="block text-xs font-medium text-stone-700">
                  Địa chỉ giao hàng *
                  <textarea required minLength={5} maxLength={500} rows={2} value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-600" />
                </label>
                <label className="block text-xs font-medium text-stone-700">
                  Ghi chú
                  <textarea maxLength={1000} rows={2} value={note} onChange={(event) => setNote(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-600" />
                </label>
                {error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{error}</p>}
                <button type="submit" disabled={submitting} className="w-full rounded-full bg-green-700 py-3 text-sm font-semibold text-white hover:bg-green-600 disabled:cursor-wait disabled:opacity-60">
                  {submitting ? 'Đang gửi đơn...' : `Xác nhận đặt hàng · ${formatVnd(total)}`}
                </button>
              </form>
            )}
            <a
              href="tel:0395606644"
              className="mt-3 block rounded-full border border-green-700 py-3 text-center text-sm font-semibold text-green-800 transition-colors hover:bg-green-50"
            >
              Gọi hotline xác nhận đơn
            </a>
            <button
              onClick={clear}
              className="mt-3 block w-full text-center text-xs text-stone-500 hover:text-red-600"
            >
              Xóa toàn bộ giỏ hàng
            </button>
            <Link
              to="/danh-muc/hoang-dan-tuyet"
              className="mt-4 block text-center text-xs font-medium text-green-700 hover:underline"
            >
              ← Tiếp tục mua sắm
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
