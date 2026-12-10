import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Phone, ShoppingBag } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import RatingStars from '@/components/RatingStars';
import { formatVnd, useCart } from '@/lib/cart';
import { getErrorMessage } from '@/lib/errors';
import { supabase, type Product, type ProductReview } from '@/lib/supabase';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [size, setSize] = useState<string>('');
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    setProduct(null);
    setReviews([]);
    setReviewsLoading(true);
    setReviewsError('');
    setActiveImg(0);
    setAdded(false);
    void (async () => {
      try {
        const { data, error: productError } = await supabase.from('products').select('*').eq('slug', slug).maybeSingle();
        if (productError) throw productError;
        if (!active) return;
        setProduct(data);
        if (data) {
          document.title = `${data.name} - Cây Giống Gỗ Quý`;
          setSize(data.sizes[0] ?? '');
          const [relatedResult, reviewResult] = await Promise.all([
            supabase
              .from('products')
              .select('*')
              .eq('category', data.category)
              .neq('id', data.id)
              .limit(4),
            supabase
              .from('product_reviews')
              .select('*')
              .eq('product_id', data.id)
              .eq('status', 'approved')
              .order('created_at', { ascending: false }),
          ]);
          if (!active) return;
          if (relatedResult.error) console.error('Could not load related products:', relatedResult.error.message);
          setRelated(relatedResult.data ?? []);
          if (reviewResult.error) setReviewsError(reviewResult.error.message);
          else setReviews(reviewResult.data ?? []);
        }
      } catch (productError) {
        if (active) setLoadError(getErrorMessage(productError, 'Không tải được thông tin sản phẩm.'));
      } finally {
        if (active) {
          setLoading(false);
          setReviewsLoading(false);
        }
      }
    })();
    return () => { active = false; };
  }, [slug]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product) return;
    setReviewSubmitting(true);
    setReviewMessage('');
    try {
      const { error: submitError } = await supabase.from('product_reviews').insert({
        product_id: product.id,
        customer_name: reviewName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
        status: 'pending',
      });
      if (submitError) throw submitError;
      setReviewName('');
      setReviewRating(5);
      setReviewComment('');
      setReviewMessage('Cảm ơn bạn! Đánh giá đã được gửi và sẽ hiển thị sau khi được duyệt.');
    } catch (submitError) {
      setReviewMessage(getErrorMessage(submitError, 'Không gửi được đánh giá.'));
    } finally {
      setReviewSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-stone-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-stone-200" />
            <div className="h-32 w-full animate-pulse rounded bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <p className="font-serif text-2xl font-bold text-stone-900">
          {loadError ? 'Không tải được cây giống' : 'Không tìm thấy cây giống'}
        </p>
        {loadError && <p role="alert" className="mt-3 text-sm text-red-700">{loadError}</p>}
        <Link to="/danh-muc/hoang-dan-tuyet" className="mt-4 inline-block text-sm text-green-700 hover:underline">
          ← Về danh mục cây giống
        </Link>
      </div>
    );
  }

  const discount =
    product.old_price && product.old_price > product.price
      ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
      : null;

  const handleAdd = (goCart: boolean) => {
    add(product, size || 'Mặc định');
    if (goCart) navigate('/gio-hang');
    else {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs text-stone-500 transition-colors hover:text-green-700"
      >
        <ChevronLeft size={14} /> Quay lại
      </button>

      <div className="mt-5 grid gap-10 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100">
            <img
              src={product.images[activeImg]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {discount && (
              <span className="absolute left-4 top-4 rounded-full bg-green-700 px-3 py-1 text-sm font-bold text-white">
                -{discount}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square w-20 overflow-hidden rounded-lg border-2 transition-colors ${
                    i === activeImg ? 'border-green-600' : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="font-serif text-2xl font-bold leading-snug text-stone-900 md:text-3xl">
            {product.name}
          </h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-green-800">{formatVnd(product.price)}</span>
            {product.old_price && (
              <span className="text-lg text-stone-400 line-through">{formatVnd(product.old_price)}</span>
            )}
          </div>

          <div className="mt-6">
            <p className="text-sm font-semibold text-stone-800">Kích cỡ cây</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    size === s
                      ? 'border-green-700 bg-green-700 text-white'
                      : 'border-stone-300 text-stone-700 hover:border-green-600 hover:text-green-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => handleAdd(false)}
              disabled={!product.in_stock}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-600 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              {added ? (
                <>
                  <Check size={16} /> Đã thêm vào giỏ
                </>
              ) : (
                <>
                  <ShoppingBag size={16} /> Thêm vào giỏ hàng
                </>
              )}
            </button>
            <a
              href="tel:0395606644"
              className="flex items-center justify-center gap-2 rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-800 transition-colors hover:border-green-600 hover:text-green-700"
            >
              <Phone size={16} /> Gọi đặt cây
            </a>
          </div>

          <div className="mt-8 border-t border-stone-200 pt-6">
            <h2 className="font-serif text-lg font-bold text-stone-900">Mô tả cây giống</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{product.description}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-stone-600">
              <li>• Cây khỏe, không sâu bệnh, đúng giống 100%</li>
              <li>• Giao bầu đất nguyên vẹn, chống sốc khi vận chuyển</li>
              <li>• Cây chết trong 7 ngày do vận chuyển – gửi cây thay miễn phí</li>
            </ul>
          </div>
        </div>
      </div>

      <section className="mt-16 border-t border-stone-200 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-green-700">Phản hồi khách hàng</p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-900">Đánh giá sản phẩm</h2>
          </div>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2">
              <RatingStars rating={reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length} size={19} />
              <span className="text-sm font-semibold text-stone-800">
                {(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)}
              </span>
              <span className="text-sm text-stone-500">({reviews.length})</span>
            </div>
          )}
        </div>

        {reviewsError && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Không tải được đánh giá: {reviewsError}</p>}
        {reviewsLoading ? (
          <p className="mt-5 text-sm text-stone-500">Đang tải đánh giá...</p>
        ) : reviews.length === 0 ? (
          <p className="mt-5 text-sm text-stone-500">Sản phẩm chưa có đánh giá được duyệt.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-stone-900">{review.customer_name}</p>
                  <time className="text-xs text-stone-500" dateTime={review.created_at}>
                    {new Date(review.created_at).toLocaleDateString('vi-VN')}
                  </time>
                </div>
                <RatingStars rating={review.rating} />
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-600">{review.comment}</p>
              </article>
            ))}
          </div>
        )}

        <form onSubmit={submitReview} className="mt-8 max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-stone-900">Viết đánh giá</h3>
          <label className="mt-4 block text-sm font-medium text-stone-700">
            Tên của bạn *
            <input
              required
              minLength={2}
              maxLength={100}
              value={reviewName}
              onChange={(event) => setReviewName(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-green-600"
            />
          </label>
          <div className="mt-4">
            <p className="text-sm font-medium text-stone-700">Số sao *</p>
            <RatingStars rating={reviewRating} size={24} onChange={setReviewRating} />
          </div>
          <label className="mt-4 block text-sm font-medium text-stone-700">
            Nhận xét *
            <textarea
              required
              minLength={3}
              maxLength={2000}
              rows={4}
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-green-600"
            />
          </label>
          {reviewMessage && (
            <p role="status" className={`mt-3 text-sm ${reviewMessage.startsWith('Cảm ơn') ? 'text-green-700' : 'text-red-700'}`}>
              {reviewMessage}
            </p>
          )}
          <button
            type="submit"
            disabled={reviewSubmitting}
            className="mt-4 rounded-full bg-green-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-600 disabled:cursor-wait disabled:opacity-60"
          >
            {reviewSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
          </button>
          <p className="mt-3 text-xs text-stone-500">Đánh giá sẽ được hiển thị sau khi quản trị viên duyệt.</p>
        </form>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl font-bold text-stone-900">Cây giống cùng loại</h2>
          <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
