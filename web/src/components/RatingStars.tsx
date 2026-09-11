interface Props {
  rating: number;
  size?: 'sm' | 'md';
}

export function RatingStars({ rating, size = 'sm' }: Props) {
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <span className={`inline-flex items-center gap-1 font-semibold text-[var(--color-text)] ${textSize}`}>
      <span className="text-amber-500">★</span>
      {rating > 0 ? rating.toFixed(1) : 'New'}
    </span>
  );
}
