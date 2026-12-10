import { useState, type ChangeEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { uploadImage } from '@/lib/categories';

interface ImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  multiple?: boolean;
}

export default function ImageUpload({ images, onChange, multiple = true }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    setError('');
    let nextImages = multiple ? [...images] : [];
    try {
      for (const file of files) {
        const url = await uploadImage(file);
        nextImages = multiple ? [...nextImages, url] : [url];
        onChange(nextImages);
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Không tải được ảnh lên.');
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((image, index) => (
          <div key={`${image}-${index}`} className="relative h-24 w-24 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
            <img src={image} alt={`Ảnh ${index + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-stone-700 hover:text-red-600"
              aria-label={`Xóa ảnh ${index + 1}`}
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {(multiple || images.length === 0) && (
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-stone-300 bg-stone-50 text-xs text-stone-500 hover:border-green-600 hover:text-green-700">
            <ImagePlus size={20} />
            <span>{uploading ? 'Đang tải...' : 'Thêm ảnh'}</span>
            <input
              type="file"
              accept="image/*"
              multiple={multiple}
              disabled={uploading}
              onChange={handleSelect}
              className="sr-only"
            />
          </label>
        )}
      </div>
      <p className="mt-2 text-xs text-stone-500">Chỉ nhận ảnh, tối đa 5 MB mỗi ảnh.</p>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
