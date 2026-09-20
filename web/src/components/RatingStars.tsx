import { Star } from 'lucide-react';

interface Props {
  rating: number;
  size?: 'sm' | 'md';
}

export function RatingStars({ rating, size = 'sm' }: Props) {
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <span className={`inline-flex items-center gap-1 font-semibold text-[var(--color-text)] ${textSize}`}>
      <Star className={`${size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} ${rating > 0 ? 'fill-amber-500 text-amber-500' : 'text-[var(--color-text-secondary)]'}`} aria-hidden="true" />
      {rating > 0 ? rating.toFixed(1) : 'New'}
    </span>
  );
}
