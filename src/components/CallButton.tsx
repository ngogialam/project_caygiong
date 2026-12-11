import { useState, type FormEvent } from 'react';
import { ExternalLink, MessageCircle, Phone, Send, X } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

const ZALO_LINK = 'https://zalo.me/0395606644';
const EMPTY_FORM = { customer_name: '', phone: '', message: '' };

export default function CallButton() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError('');

    try {
      const { error: insertError } = await supabase.from('contact_leads').insert({
        customer_name: form.customer_name.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      });
      if (insertError) throw insertError;
      setSubmitted(true);
      setForm(EMPTY_FORM);
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'Chưa gửi được thông tin. Vui lòng thử lại.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-20 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          role="dialog"
          aria-label="Chat tư vấn"
          className="absolute bottom-32 right-0 w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
        >
          <div className="flex items-start justify-between bg-green-800 px-5 py-4 text-white">
            <div>
              <h2 className="font-semibold">Tư vấn cây giống</h2>
              <p className="mt-1 text-xs text-green-100">Để lại thông tin, vườn sẽ liên hệ với bạn.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-green-100 hover:bg-white/10 hover:text-white"
              aria-label="Đóng khung chat"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4 p-5">
            <a
              href={ZALO_LINK}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-100"
            >
              <MessageCircle size={17} /> Nhắn tin qua Zalo <ExternalLink size={14} />
            </a>

            {submitted ? (
              <div role="status" className="rounded-lg bg-green-50 p-4 text-center">
                <p className="font-semibold text-green-800">Đã nhận thông tin!</p>
                <p className="mt-1 text-sm text-green-700">Vườn sẽ sớm liên hệ lại với bạn.</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-3 text-sm font-medium text-green-800 underline"
                >
                  Gửi thông tin khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <p className="text-sm font-semibold text-stone-800">Để lại thông tin liên hệ</p>
                <label className="block text-xs font-medium text-stone-600">
                  Tên của bạn
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    value={form.customer_name}
                    onChange={(event) => setForm({ ...form, customer_name: event.target.value })}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-green-600"
                  />
                </label>
                <label className="block text-xs font-medium text-stone-600">
                  Số điện thoại
                  <input
                    required
                    type="tel"
                    minLength={8}
                    maxLength={30}
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-green-600"
                  />
                </label>
                <label className="block text-xs font-medium text-stone-600">
                  Bạn cần tư vấn gì?
                  <textarea
                    required
                    minLength={2}
                    maxLength={1000}
                    rows={3}
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    className="mt-1 w-full resize-y rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-green-600"
                  />
                </label>
                {error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{error}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
                >
                  <Send size={16} /> {sending ? 'Đang gửi...' : 'Gửi thông tin'}
                </button>
                <p className="text-center text-[11px] text-stone-400">Thông tin chỉ được dùng để liên hệ tư vấn.</p>
              </form>
            )}

          </div>
        </section>
      )}

      <a
        href="tel:0395606644"
        aria-label="Gọi 039 560 6644"
        className="flex items-center gap-2 rounded-full border border-green-200 bg-white py-3 pl-4 pr-5 text-sm font-semibold text-green-800 shadow-lg transition-transform hover:scale-105 hover:bg-green-50 active:scale-95"
      >
        <Phone size={18} /> Gọi 039 560 6644
      </a>

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? 'Đóng chat tư vấn' : 'Mở chat tư vấn'}
        className="flex items-center gap-2 rounded-full bg-green-700 py-3 pl-4 pr-5 text-sm font-semibold text-white shadow-lg shadow-green-900/30 transition-transform hover:scale-105 hover:bg-green-600 active:scale-95"
      >
        {open ? <X size={19} /> : <MessageCircle size={19} />}
        {open ? 'Đóng' : 'Chat tư vấn'}
      </button>
    </div>
  );
}
