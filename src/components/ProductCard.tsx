import { Link } from 'react-router-dom';
import { formatVnd } from '@/lib/cart';
import type { Product } from '@/lib/supabase';

export default function ProductCard({ product }: { product: Product }) {
  const img = product.images[0];
  const hoverImg = product.images[1];
  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : null;

  return (
    <Link
      to={`/san-pham/${product.slug}`}
      className="group block overflow-hidden rounded-xl border border-stone-200 bg-white transition-all hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        {img && (
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0"
          />
        )}
        {hoverImg && (
          <img
            src={hoverImg}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-green-700 px-2.5 py-1 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {!product.in_stock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold text-stone-700">
            Hết hàng
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 min-h-11 text-sm font-medium leading-snug text-stone-800 transition-colors group-hover:text-green-700">
          {product.name}
        </h3>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-base font-bold text-green-800">{formatVnd(product.price)}</span>
          {product.old_price && (
            <span className="text-sm text-stone-400 line-through">{formatVnd(product.old_price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
