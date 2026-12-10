import { useEffect, useState } from 'react';
import ImageUpload from '@/components/admin/ImageUpload';
import { DEFAULT_HERO_IMAGE } from '@/lib/homepage';
import { getErrorMessage } from '@/lib/errors';
import { supabase } from '@/lib/supabase';

export default function AdminHomepage() {
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const { data, error: loadError } = await supabase
          .from('homepage_settings')
          .select('hero_image_url')
          .eq('id', true)
          .maybeSingle();
        if (loadError) throw loadError;
        setImageUrl(data?.hero_image_url ?? '');
      } catch (loadError) {
        setError(getErrorMessage(loadError, 'Không tải được cấu hình banner.'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave() {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { error: saveError } = await supabase.from('homepage_settings').upsert(
        {
          id: true,
          hero_image_url: imageUrl.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' },
      );
      if (saveError) throw saveError;
      setSuccess('Đã lưu ảnh banner trang chủ.');
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Không lưu được ảnh banner.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Giao diện cửa hàng</p>
      <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900">Banner trang chủ</h1>
      <p className="mt-2 text-sm text-stone-600">Thay ảnh nền lớn ở đầu trang chủ. Ảnh được tải lên sẽ hiển thị sau khi lưu.</p>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-800">{success}</p>}

      {loading ? (
        <p className="mt-8 text-sm text-stone-500">Đang tải cấu hình...</p>
      ) : (
        <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
          <div className="overflow-hidden rounded-xl bg-green-950">
            <img
              src={imageUrl || DEFAULT_HERO_IMAGE}
              alt="Xem trước ảnh banner trang chủ"
              className="aspect-[16/7] w-full object-cover opacity-80"
            />
          </div>

          <div className="mt-6">
            <p className="mb-2 text-sm font-medium text-stone-700">Ảnh banner</p>
            <ImageUpload
              images={imageUrl ? [imageUrl] : []}
              multiple={false}
              onChange={(images) => {
                setImageUrl(images[0] ?? '');
                setSuccess('');
              }}
            />
            <p className="mt-2 text-xs text-stone-500">
              Xóa ảnh đã chọn để dùng lại ảnh mặc định. Tải ảnh mới lên rồi bấm Lưu thay đổi.
            </p>
          </div>

          <div className="mt-6 flex justify-end border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
