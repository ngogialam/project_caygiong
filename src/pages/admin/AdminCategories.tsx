import { useEffect, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, GripVertical, Pencil, Plus, Trash2, X } from 'lucide-react';
import ImageUpload from '@/components/admin/ImageUpload';
import { slugify } from '@/lib/categories';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type Category } from '@/lib/supabase';

interface CategoryDraft {
  name: string;
  slug: string;
  description: string;
  image_url: string;
}

const EMPTY_DRAFT: CategoryDraft = { name: '', slug: '', description: '', image_url: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [draggedCategoryId, setDraggedCategoryId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CategoryDraft>(EMPTY_DRAFT);

  async function loadCategories() {
    setLoading(true);
    setError('');
    try {
      const { data, error: loadError } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order')
        .order('name');
      if (loadError) throw loadError;
      setCategories(data ?? []);
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Không tải được danh mục.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function openCreate() {
    setEditing(null);
    setDraft(EMPTY_DRAFT);
    setSlugTouched(false);
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setDraft({
      name: category.name,
      slug: category.slug,
      description: category.description,
      image_url: category.image_url,
    });
    setSlugTouched(true);
    setFormError('');
    setFormOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing && editing.slug !== draft.slug.trim()) {
        const { count, error: usageError } = await supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('category', editing.slug);
        if (usageError) throw usageError;
        if (count) {
          throw new Error('Không thể đổi slug khi danh mục đang có sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước.');
        }
      }

      const payload = {
        name: draft.name.trim(),
        slug: draft.slug.trim(),
        description: draft.description.trim(),
        image_url: draft.image_url,
        sort_order: editing?.sort_order
          ?? categories.reduce((max, category) => Math.max(max, category.sort_order), 0) + 1,
        updated_at: new Date().toISOString(),
      };
      const result = editing
        ? await supabase.from('categories').update(payload).eq('id', editing.id)
        : await supabase.from('categories').insert(payload);
      if (result.error) throw result.error;
      setFormOpen(false);
      await loadCategories();
    } catch (saveError) {
      setFormError(getErrorMessage(saveError, 'Không lưu được danh mục.'));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;
    try {
      const { count, error: usageError } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('category', category.slug);
      if (usageError) throw usageError;
      if (count) {
        throw new Error(`Không thể xóa "${category.name}" vì đang có ${count} sản phẩm thuộc danh mục này.`);
      }
      const { error: deleteError } = await supabase.from('categories').delete().eq('id', category.id);
      if (deleteError) throw deleteError;
      await loadCategories();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Không xóa được danh mục.'));
    }
  }

  async function saveCategoryOrder(orderedCategories: Category[]) {
    const updatedAt = new Date().toISOString();
    const payload = orderedCategories.map((category, index) => ({
      ...category,
      sort_order: index + 1,
      updated_at: updatedAt,
    }));

    setCategories(payload);
    setSaving(true);
    setError('');
    try {
      const { error: saveError } = await supabase
        .from('categories')
        .upsert(payload, { onConflict: 'id' });
      if (saveError) throw saveError;
    } catch (saveError) {
      const message = getErrorMessage(saveError, 'Không lưu được thứ tự danh mục.');
      await loadCategories();
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  function moveCategory(categoryId: string, direction: -1 | 1) {
    const currentIndex = categories.findIndex((category) => category.id === categoryId);
    const destinationIndex = currentIndex + direction;
    if (currentIndex < 0 || destinationIndex < 0 || destinationIndex >= categories.length) return;

    const reordered = [...categories];
    [reordered[currentIndex], reordered[destinationIndex]] = [
      reordered[destinationIndex],
      reordered[currentIndex],
    ];
    void saveCategoryOrder(reordered);
  }

  function dropCategory(targetCategoryId: string, sourceCategoryId: string | null) {
    if (!sourceCategoryId || sourceCategoryId === targetCategoryId) return;
    const sourceIndex = categories.findIndex((category) => category.id === sourceCategoryId);
    const targetIndex = categories.findIndex((category) => category.id === targetCategoryId);
    if (sourceIndex < 0 || targetIndex < 0) return;

    const reordered = [...categories];
    const [movedCategory] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, movedCategory);
    void saveCategoryOrder(reordered);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Cấu trúc cửa hàng</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Danh mục</h1>
          <p className="mt-2 text-sm text-stone-600">Kéo biểu tượng tay nắm hoặc dùng mũi tên để đổi thứ tự hiển thị trên website.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600">
          <Plus size={17} /> Thêm danh mục
        </button>
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải danh mục...</p>
      ) : categories.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">Chưa có danh mục nào.</div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => (
            <article
              key={category.id}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const sourceCategoryId = event.dataTransfer.getData('text/plain') || draggedCategoryId;
                dropCategory(category.id, sourceCategoryId);
                setDraggedCategoryId(null);
              }}
              className={`overflow-hidden rounded-2xl border border-stone-200 bg-white ${draggedCategoryId === category.id ? 'opacity-50' : ''}`}
            >
              <div className="aspect-[16/7] bg-stone-100">
                {category.image_url && <img src={category.image_url} alt={category.name} className="h-full w-full object-cover" />}
              </div>
              <div className="p-5">
                <h2 className="font-serif text-lg font-bold text-stone-900">{category.name}</h2>
                <p className="mt-1 text-xs text-stone-500">/{category.slug}</p>
                <p className="mt-3 min-h-10 text-sm leading-relaxed text-stone-600">{category.description || 'Chưa có mô tả.'}</p>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      draggable={!saving}
                      onDragStart={(event) => {
                        setDraggedCategoryId(category.id);
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', category.id);
                      }}
                      onDragEnd={() => setDraggedCategoryId(null)}
                      disabled={saving}
                      className="cursor-grab rounded-lg p-2 text-stone-500 hover:bg-green-50 hover:text-green-700 active:cursor-grabbing disabled:opacity-50"
                      aria-label={`Kéo để sắp xếp ${category.name}`}
                      title="Kéo để sắp xếp"
                    >
                      <GripVertical size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCategory(category.id, -1)}
                      disabled={saving || index === 0}
                      className="rounded-lg p-2 text-stone-500 hover:bg-green-50 hover:text-green-700 disabled:opacity-30"
                      aria-label={`Đưa ${category.name} lên`}
                    >
                      <ChevronUp size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCategory(category.id, 1)}
                      disabled={saving || index === categories.length - 1}
                      className="rounded-lg p-2 text-stone-500 hover:bg-green-50 hover:text-green-700 disabled:opacity-30"
                      aria-label={`Đưa ${category.name} xuống`}
                    >
                      <ChevronDown size={17} />
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(category)} className="rounded-lg p-2 text-stone-500 hover:bg-green-50 hover:text-green-700" aria-label={`Sửa ${category.name}`}><Pencil size={16} /></button>
                    <button type="button" onClick={() => void handleDelete(category)} className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700" aria-label={`Xóa ${category.name}`}><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/50 p-4">
          <div className="mx-auto my-6 max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <h2 className="font-serif text-xl font-bold text-stone-900">{editing ? 'Sửa danh mục' : 'Thêm danh mục'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="rounded-full p-2 text-stone-500 hover:bg-stone-100" aria-label="Đóng"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4 p-6">
              <label className="block text-sm font-medium text-stone-700">
                Tên danh mục *
                <input
                  required
                  value={draft.name}
                  onChange={(event) => {
                    const name = event.target.value;
                    setDraft((current) => ({ ...current, name, slug: slugTouched ? current.slug : slugify(name) }));
                  }}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600"
                />
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Slug URL *
                <input
                  required
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  value={draft.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setDraft({ ...draft, slug: event.target.value });
                  }}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600"
                />
              </label>
              <label className="block text-sm font-medium text-stone-700">
                Mô tả
                <textarea rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none focus:border-green-600" />
              </label>
              <div>
                <p className="mb-2 text-sm font-medium text-stone-700">Ảnh đại diện</p>
                <ImageUpload images={draft.image_url ? [draft.image_url] : []} multiple={false} onChange={(images) => setDraft({ ...draft, image_url: images[0] ?? '' })} />
              </div>
              {formError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
              <div className="flex justify-end gap-3 border-t border-stone-100 pt-4">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50">Hủy</button>
                <button type="submit" disabled={saving} className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60">{saving ? 'Đang lưu...' : 'Lưu danh mục'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
