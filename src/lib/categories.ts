import type { Category } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 'hoang-dan-tuyet',
    name: 'Hoàng đàn tuyết Lạng Sơn',
    slug: 'hoang-dan-tuyet',
    description: 'Cây hoàng đàn tuyết giống chuẩn Lạng Sơn.',
    image_url: 'https://images.pexels.com/photos/29796722/pexels-photo-29796722.jpeg?auto=compress&cs=tinysrgb&w=940',
    sort_order: 1,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'tram-huong-ghep',
    name: 'Trầm hương ghép',
    slug: 'tram-huong-ghep',
    description: 'Cây trầm hương ghép khỏe, đúng giống.',
    image_url: 'https://images.pexels.com/photos/39334658/pexels-photo-39334658.jpeg?auto=compress&cs=tinysrgb&w=940',
    sort_order: 2,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'cay-cong-trinh',
    name: 'Cây công trình',
    slug: 'cay-cong-trinh',
    description: 'Cây xanh phù hợp công trình và nhiều không gian.',
    image_url: 'https://images.pexels.com/photos/11678841/pexels-photo-11678841.jpeg?auto=compress&cs=tinysrgb&w=940',
    sort_order: 3,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'cay-duoc-lieu',
    name: 'Cây dược liệu',
    slug: 'cay-duoc-lieu',
    description: 'Các giống cây dược liệu được tuyển chọn.',
    image_url: 'https://images.pexels.com/photos/6508563/pexels-photo-6508563.jpeg?auto=compress&cs=tinysrgb&w=940',
    sort_order: 4,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'cay-go-quy',
    name: 'Cây gỗ quý',
    slug: 'cay-go-quy',
    description: 'Các giống cây gỗ quý được tuyển chọn.',
    image_url: 'https://images.pexels.com/photos/11678841/pexels-photo-11678841.jpeg?auto=compress&cs=tinysrgb&w=940',
    sort_order: 5,
    created_at: '',
    updated_at: '',
  },
];

export function getCategoryImage(category: Category): string {
  return category.image_url
    || FALLBACK_CATEGORIES.find((item) => item.slug === category.slug)?.image_url
    || FALLBACK_CATEGORIES[0].image_url;
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Ảnh không được lớn hơn 5 MB.');
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage
    .from('product-images')
    .upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false });

  if (error) throw error;

  return supabase.storage.from('product-images').getPublicUrl(data.path).data.publicUrl;
}
