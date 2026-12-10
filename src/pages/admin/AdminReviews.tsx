import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import RatingStars from '@/components/RatingStars';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type ProductReview, type ReviewStatus } from '@/lib/supabase';

type ReviewFilter = 'all' | ReviewStatus;

interface ProductOption {
  id: string;
  name: string;
}

interface ReviewDraft {
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
}

const EMPTY_DRAFT: ReviewDraft = {
  product_id: '',
  customer_name: '',
  rating: 5,
  comment: '',
  status: 'approved',
};

const STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Từ chối',
};

const STATUS_STYLES: Record<ReviewStatus, string> = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
};

export default function AdminReviews() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductReview | null>(null);
  const [draft, setDraft] = useState<ReviewDraft>(EMPTY_DRAFT);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [reviewsResult, productsResult] = await Promise.all([
        supabase.from('product_reviews').select('*').order('created_at', { ascending: false }),
        supabase.from('products').select('id,name').order('name'),
      ]);
      const loadError = reviewsResult.error ?? productsResult.error;
      if (loadError) throw loadError;
      setReviews(reviewsResult.data ?? []);
      setProducts(productsResult.data ?? []);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Không tải được đánh giá.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const visibleReviews = useMemo(
    () => filter === 'all' ? reviews : reviews.filter((review) => review.status === filter),
    [filter, reviews]
  );

  function openCreate() {
    setEditing(null);
    setDraft({ ...EMPTY_DRAFT, product_id: products[0]?.id ?? '' });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(review: ProductReview) {
    setEditing(review);
    setDraft({
      product_id: review.product_id,
      customer_name: review.customer_name,
      rating: review.rating,
      comment: review.comment,
      status: review.status,
    });
    setFormError('');
    setFormOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        product_id: draft.product_id,
        customer_name: draft.customer_name.trim(),
        rating: draft.rating,
        comment: draft.comment.trim(),
        status: draft.status,
        updated_at: new Date().toISOString(),
      };
      const result = editing
        ? await supabase.from('product_reviews').update(payload).eq('id', editing.id)
        : await supabase.from('product_reviews').insert(payload);
      if (result.error) throw result.error;
      setFormOpen(false);
      await loadData();
    } catch (saveError) {
      setFormError(getErrorMessage(saveError, 'Không lưu được đánh giá.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(review: ProductReview) {
    if (!window.confirm(`Xóa đánh giá của "${review.customer_name}"?`)) return;
    try {
      const { error: deleteError } = await supabase.from('product_reviews').delete().eq('id', review.id);
      if (deleteError) throw deleteError;
      await loadData();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Không xóa được đánh giá.'));
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Phản hồi khách hàng</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Đánh giá</h1>
        </div>
        <button type="button" onClick={openCreate} disabled={products.length === 0} className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50">
          <Plus size={17} /> Thêm đánh giá
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as ReviewFilter[]).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${filter === value ? 'bg-green-700 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:text-green-700'}`}
          >
            {value === 'all' ? `Tất cả (${reviews.length})` : `${STATUS_LABELS[value]} (${reviews.filter((review) => review.status === value).length})`}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải đánh giá...</p>
      ) : visibleReviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          Chưa có đánh giá nào trong mục này.
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-5 py-3">Khách hàng</th>
                  <th className="px-5 py-3">Sản phẩm</th>
                  <th className="px-5 py-3">Đánh giá</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {visibleReviews.map((review) => (
                  <tr key={review.id} className="align-top">
                    <td className="max-w-xs px-5 py-4">
                      <p className="font-semibold text-stone-900">{review.customer_name}</p>
                      <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-stone-500">{review.comment}</p>
                      <time className="mt-2 block text-[11px] text-stone-400" dateTime={review.created_at}>{new Date(review.created_at).toLocaleString('vi-VN')}</time>
                    </td>
                    <td className="px-5 py-4 text-stone-700">{products.find((product) => product.id === review.product_id)?.name ?? 'Sản phẩm đã xóa'}</td>
                    <td className="px-5 py-4"><RatingStars rating={review.rating} /></td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[review.status]}`}>{STATUS_LABELS[review.status]}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openEdit(review)} className="rounded-lg p-2 text-stone-500 hover:bg-green-50 hover:text-green-700" aria-label={`Sửa đánh giá của ${review.customer_name}`}><Pencil size={16} /></button>
                        <button type="button" onClick={() => void handleDelete(review)} className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700" aria-label={`Xóa đánh giá của ${review.customer_name}`}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/50 p-4">
          <div className="mx-auto my-6 max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <h2 className="font-serif text-xl font-bold text-stone-900">{editing ? 'Sửa đánh giá' : 'Thêm đánh giá'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label="Đóng"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4 p-6">
              <label className="block text-sm font-medium text-stone-700">
                Sản phẩm *
                <select required value={draft.product_id} onChange={(event) => setDraft({ ...draft, product_id: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal outline-none focus:border-green-600">
                  <option value="" disabled>Chọn sản phẩm</option>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Tên khách hàng *
                <input required minLength={2} maxLength={100} value={draft.customer_name} onChange={(event) => setDraft({ ...draft, customer_name: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
              </label>
              <div>
                <p className="text-sm font-medium text-stone-700">Số sao *</p>
                <RatingStars rating={draft.rating} size={24} onChange={(rating) => setDraft({ ...draft, rating })} />
              </div>
              <label className="block text-sm font-medium text-stone-700">
                Nội dung *
                <textarea required minLength={3} maxLength={2000} rows={4} value={draft.comment} onChange={(event) => setDraft({ ...draft, comment: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Trạng thái *
                <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as ReviewStatus })} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal outline-none focus:border-green-600">
                  {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              {formError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
              <div className="flex justify-end gap-3 border-t border-stone-100 pt-4">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Hủy</button>
                <button type="submit" disabled={saving} className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">{saving ? 'Đang lưu...' : 'Lưu đánh giá'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
