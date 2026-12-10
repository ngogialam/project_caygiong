import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  size?: number;
  onChange?: (rating: number) => void;
}

export default function RatingStars({ rating, size = 16, onChange }: RatingStarsProps) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      role={onChange ? 'radiogroup' : undefined}
      aria-label={onChange ? 'Chọn số sao đánh giá' : `Đánh giá ${rating} trên 5 sao`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const icon = <Star size={size} fill={star <= Math.round(rating) ? 'currentColor' : 'none'} />;
        return onChange ? (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} sao`}
            onClick={() => onChange(star)}
            className={`rounded-sm ${star <= rating ? 'text-amber-500' : 'text-stone-300'} hover:text-amber-500`}
          >
            {icon}
          </button>
        ) : (
          <span key={star} aria-hidden="true" className={star <= Math.round(rating) ? 'text-amber-500' : 'text-stone-300'}>
            {icon}
          </span>
        );
      })}
    </div>
  );
}
