import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import ImageUpload from '@/components/admin/ImageUpload';
import { formatVnd } from '@/lib/cart';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type Category, type Product } from '@/lib/supabase';

interface ProductDraft {
  name: string;
  slug: string;
  category: string;
  description: string;
  price: string;
  old_price: string;
  sizes: string;
  images: string[];
  featured: boolean;
  in_stock: boolean;
}

const EMPTY_DRAFT: ProductDraft = {
  name: '',
  slug: '',
  category: '',
  description: '',
  price: '',
  old_price: '',
  sizes: '',
  images: [],
  featured: false,
  in_stock: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [productResult, categoryResult] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('sort_order').order('name'),
      ]);
      const loadError = productResult.error ?? categoryResult.error;
      if (loadError) throw loadError;
      setProducts(productResult.data ?? []);
      setCategories(categoryResult.data ?? []);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Không tải được dữ liệu.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function openCreate() {
    setEditing(null);
    setDraft({ ...EMPTY_DRAFT, category: categories[0]?.slug ?? '' });
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setDraft({
      name: product.name,
      slug: product.slug,
      category: product.category,
      description: product.description,
      price: String(product.price),
      old_price: product.old_price === null ? '' : String(product.old_price),
      sizes: product.sizes.join(', '),
      images: [...product.images],
      featured: product.featured,
      in_stock: product.in_stock,
    });
    setFormError('');
    setFormOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    const payload = {
      name: draft.name.trim(),
      slug: draft.slug.trim(),
      category: draft.category,
      description: draft.description.trim(),
      price: Number(draft.price),
      old_price: draft.old_price ? Number(draft.old_price) : null,
      sizes: draft.sizes.split(',').map((size) => size.trim()).filter(Boolean),
      images: draft.images,
      featured: draft.featured,
      in_stock: draft.in_stock,
    };

    try {
      const result = editing
        ? await supabase.from('products').update(payload).eq('id', editing.id)
        : await supabase.from('products').insert(payload);
      if (result.error) throw result.error;
      setFormOpen(false);
      await loadData();
    } catch (saveError) {
      setFormError(getErrorMessage(saveError, 'Không lưu được sản phẩm.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Xóa sản phẩm "${product.name}"?`)) return;
    try {
      const { error: deleteError } = await supabase.from('products').delete().eq('id', product.id);
      if (deleteError) throw deleteError;
      await loadData();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Không xóa được sản phẩm.'));
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Danh mục cửa hàng</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Sản phẩm</h1>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600">
          <Plus size={17} /> Thêm sản phẩm
        </button>
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải sản phẩm...</p>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">Chưa có sản phẩm nào.</div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-5 py-3">Sản phẩm</th>
                  <th className="px-5 py-3">Danh mục</th>
                  <th className="px-5 py-3">Giá</th>
                  <th className="px-5 py-3">Trạng thái</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                          {product.images[0] && <img src={product.images[0]} alt="" className="h-full w-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-sm truncate font-medium text-stone-900">{product.name}</p>
                          <p className="mt-0.5 text-xs text-stone-500">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-stone-600">{categories.find((category) => category.slug === product.category)?.name ?? product.category}</td>
                    <td className="px-5 py-3 font-semibold text-green-800">{formatVnd(product.price)}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${product.in_stock ? 'bg-green-50 text-green-700' : 'bg-stone-100 text-stone-500'}`}>
                        {product.in_stock ? 'Còn hàng' : 'Hết hàng'}
                      </span>
                      {product.featured && <span className="ml-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">Nổi bật</span>}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openEdit(product)} className="rounded-lg p-2 text-stone-500 hover:bg-green-50 hover:text-green-700" aria-label={`Sửa ${product.name}`}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => void handleDelete(product)} className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700" aria-label={`Xóa ${product.name}`}>
                          <Trash2 size={16} />
                        </button>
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
          <div className="mx-auto my-6 max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <h2 className="font-serif text-xl font-bold text-stone-900">{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label="Đóng">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-stone-700">
                  Tên sản phẩm *
                  <input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
                </label>
                <label className="text-sm font-medium text-stone-700">
                  Slug URL *
                  <input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
                </label>
                <label className="text-sm font-medium text-stone-700">
                  Danh mục *
                  <select required value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal outline-none focus:border-green-600">
                    <option value="" disabled>Chọn danh mục</option>
                    {categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium text-stone-700">
                  Giá bán (₫) *
                  <input required min="0" step="1" type="number" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
                </label>
                <label className="text-sm font-medium text-stone-700">
                  Giá cũ (không bắt buộc)
                  <input min="0" step="1" type="number" value={draft.old_price} onChange={(event) => setDraft({ ...draft, old_price: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
                </label>
                <label className="text-sm font-medium text-stone-700">
                  Kích cỡ (phân cách bằng dấu phẩy)
                  <input value={draft.sizes} onChange={(event) => setDraft({ ...draft, sizes: event.target.value })} placeholder="Cao 60-80cm, Cao 80-100cm" className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
                </label>
              </div>

              <label className="block text-sm font-medium text-stone-700">
                Mô tả
                <textarea rows={4} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
              </label>

              <div>
                <p className="mb-2 text-sm font-medium text-stone-700">Ảnh sản phẩm</p>
                <ImageUpload images={draft.images} onChange={(images) => setDraft({ ...draft, images })} />
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm text-stone-700">
                  <input type="checkbox" checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} className="h-4 w-4 accent-green-700" />
                  Sản phẩm nổi bật
                </label>
                <label className="flex items-center gap-2 text-sm text-stone-700">
                  <input type="checkbox" checked={draft.in_stock} onChange={(event) => setDraft({ ...draft, in_stock: event.target.checked })} className="h-4 w-4 accent-green-700" />
                  Còn hàng
                </label>
              </div>

              {formError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
              <div className="flex justify-end gap-3 border-t border-stone-100 pt-4">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Hủy</button>
                <button type="submit" disabled={saving} className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">{saving ? 'Đang lưu...' : 'Lưu sản phẩm'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
