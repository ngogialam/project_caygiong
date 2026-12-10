import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, MapPin, Phone } from 'lucide-react';
import { FALLBACK_CATEGORIES } from '@/lib/categories';
import { supabase, type Category } from '@/lib/supabase';

export default function Footer() {
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('sort_order')
          .order('name');
        if (!active) return;
        if (error) {
          console.error('Could not load footer categories:', error.message);
        } else if (data?.length) {
          setCategories(data);
        }
      } catch (error) {
        console.error('Could not load footer categories:', error);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <footer className="mt-20 bg-green-950 text-green-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <p className="font-serif text-xl font-bold">Cây Giống Gỗ Quý</p>
          <p className="mt-3 text-sm leading-relaxed text-green-200/80">
            Chuyên cung cấp cây giống gỗ quý, cây công trình và cây dược liệu. Cam kết đúng giống, cây khỏe
            không sâu bệnh, hỗ trợ kỹ thuật trồng trọt trọn đời cây.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider">Danh mục</p>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/danh-muc/${category.slug}`} className="hover:text-lime-300">{category.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider">Liên hệ</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-lime-400" />
              Phú Thọ hoặc Lạng Sơn Việt Nam 
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="shrink-0 text-lime-400" />
              <a href="tel:0395606644" className="hover:text-lime-300">
                039 560 6644
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Facebook size={16} className="shrink-0 text-lime-400" />
              <a href="https://www.facebook.com/duoclieucaygiong88" target="_blank" rel="noreferrer" className="hover:text-lime-300">
                fb.com/duoclieucaygiong88
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-green-900 py-5 text-center text-xs text-green-200/60">
        © 2026 Cây Giống Gỗ Quý. Giao giống uy tín toàn quốc.
      </div>
    </footer>
  );
}
