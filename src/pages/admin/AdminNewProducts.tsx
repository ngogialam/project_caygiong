import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type HomepageNewProduct, type Product } from '@/lib/supabase';

export default function AdminNewProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [entries, setEntries] = useState<HomepageNewProduct[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [productsResult, entriesResult] = await Promise.all([
        supabase.from('products').select('*').order('name'),
        supabase
          .from('homepage_new_products')
          .select('*')
          .order('sort_order')
          .order('created_at'),
      ]);
      if (productsResult.error) throw productsResult.error;
      if (entriesResult.error) throw entriesResult.error;
      setProducts(productsResult.data ?? []);
      setEntries(entriesResult.data ?? []);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Không tải được danh sách sản phẩm mới.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const availableProducts = products.filter(
    (product) => !entries.some((entry) => entry.product_id === product.id),
  );

  async function handleAdd() {
    if (!selectedProductId) return;
    setSaving(true);
    setError('');
    try {
      const sortOrder = entries.reduce((max, entry) => Math.max(max, entry.sort_order), 0) + 1;
      const { error: insertError } = await supabase.from('homepage_new_products').insert({
        product_id: selectedProductId,
        sort_order: sortOrder,
        is_active: true,
      });
      if (insertError) throw insertError;
      setSelectedProductId('');
      await loadData();
    } catch (addError) {
      setError(getErrorMessage(addError, 'Không thêm được sản phẩm vào danh sách.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(entry: HomepageNewProduct) {
    setSaving(true);
    setError('');
    try {
      const { error: updateError } = await supabase
        .from('homepage_new_products')
        .update({ is_active: !entry.is_active, updated_at: new Date().toISOString() })
        .eq('id', entry.id);
      if (updateError) throw updateError;
      setEntries((current) =>
        current.map((item) => (item.id === entry.id ? { ...item, is_active: !entry.is_active } : item)),
      );
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'Không cập nhật được trạng thái hiển thị.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(entry: HomepageNewProduct) {
    setSaving(true);
    setError('');
    try {
      const { error: deleteError } = await supabase
        .from('homepage_new_products')
        .delete()
        .eq('id', entry.id);
      if (deleteError) throw deleteError;
      setEntries((current) => current.filter((item) => item.id !== entry.id));
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Không gỡ được sản phẩm khỏi danh sách.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const neighbor = entries[index + direction];
    const entry = entries[index];
    if (!entry || !neighbor) return;

    setSaving(true);
    setError('');
    try {
      const { error: firstError } = await supabase
        .from('homepage_new_products')
        .update({ sort_order: neighbor.sort_order, updated_at: new Date().toISOString() })
        .eq('id', entry.id);
      if (firstError) throw firstError;

      const { error: secondError } = await supabase
        .from('homepage_new_products')
        .update({ sort_order: entry.sort_order, updated_at: new Date().toISOString() })
        .eq('id', neighbor.id);
      if (secondError) {
        await loadData();
        throw secondError;
      }

      setEntries((current) => {
        const reordered = [...current];
        [reordered[index], reordered[index + direction]] = [
          reordered[index + direction],
          reordered[index],
        ];
        return reordered;
      });
    } catch (moveError) {
      setError(getErrorMessage(moveError, 'Không đổi được thứ tự sản phẩm.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Nội dung trang chủ</p>
      <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Giống mới nhập vườn</h1>
      <p className="mt-2 text-sm text-stone-600">
        Chọn sản phẩm đã có trong cửa hàng, sắp xếp vị trí và bật hoặc tắt hiển thị. Thao tác ở đây không sửa hay xóa sản phẩm gốc.
      </p>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!loading && (
        <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row">
          <label className="min-w-0 flex-1 text-sm font-medium text-stone-700">
            Thêm sản phẩm
            <select
              value={selectedProductId}
              onChange={(event) => setSelectedProductId(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600"
            >
              <option value="">Chọn sản phẩm...</option>
              {availableProducts.map((product) => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => void handleAdd()}
            disabled={saving || !selectedProductId}
            className="inline-flex items-center justify-center gap-2 self-end rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-50"
          >
            <Plus size={17} /> Thêm
          </button>
        </section>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải danh sách...</p>
      ) : entries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
          Chưa có sản phẩm nào trong mục này.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {entries.map((entry, index) => {
            const product = products.find((item) => item.id === entry.product_id);
            return (
              <article key={entry.id} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3 sm:gap-4 sm:p-4">
                <div className="flex shrink-0 flex-col">
                  <button
                    type="button"
                    onClick={() => void handleMove(index, -1)}
                    disabled={saving || index === 0}
                    className="rounded p-1 text-stone-500 hover:bg-green-50 hover:text-green-700 disabled:opacity-30"
                    aria-label={`Đưa ${product?.name ?? 'sản phẩm'} lên`}
                  >
                    <ChevronUp size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMove(index, 1)}
                    disabled={saving || index === entries.length - 1}
                    className="rounded p-1 text-stone-500 hover:bg-green-50 hover:text-green-700 disabled:opacity-30"
                    aria-label={`Đưa ${product?.name ?? 'sản phẩm'} xuống`}
                  >
                    <ChevronDown size={18} />
                  </button>
                </div>
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:h-20 sm:w-20">
                  {product?.images[0] && (
                    <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-medium text-stone-900">{product?.name ?? 'Sản phẩm không tồn tại'}</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    {product ? `${product.price.toLocaleString('vi-VN')}₫` : entry.product_id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleToggle(entry)}
                  disabled={saving}
                  className={`rounded-lg p-2 ${entry.is_active ? 'text-green-700 hover:bg-green-50' : 'text-stone-400 hover:bg-stone-100'}`}
                  aria-label={entry.is_active ? 'Ẩn sản phẩm trên trang chủ' : 'Hiển thị sản phẩm trên trang chủ'}
                  title={entry.is_active ? 'Đang hiển thị' : 'Đang ẩn'}
                >
                  {entry.is_active ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                <button
                  type="button"
                  onClick={() => void handleRemove(entry)}
                  disabled={saving}
                  className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700"
                  aria-label={`Gỡ ${product?.name ?? 'sản phẩm'} khỏi danh sách`}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
