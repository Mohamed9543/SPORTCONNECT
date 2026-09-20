import { Star } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface Props {
  reviews: { rating: number }[];
}

export function RatingDistribution({ reviews }: Props) {
  const { t } = useLanguage();
  if (reviews.length === 0) return null;

  const total = reviews.length;
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }));
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / total;

  return (
    <div className="card mb-3 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-6" aria-label={t('reviews.distribution.title')}>
      <div className="flex shrink-0 flex-col items-center sm:min-w-[7rem]">
        <span className="text-4xl font-bold text-[var(--color-text)]">{average.toFixed(1)}</span>
        <Star className="mt-1 h-5 w-5 fill-amber-500 text-amber-500" aria-hidden="true" />
        <span className="mt-1 text-xs text-[var(--color-text-secondary)]">
          {total} {t('reviews.distribution.count')}
        </span>
      </div>
      <ul className="w-full flex-1 space-y-1.5">
        {counts.map(({ star, count }) => (
          <li
            key={star}
            className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]"
            aria-label={`${star} ${t('reviews.distribution.stars')}: ${count}`}
          >
            <span className="inline-flex w-7 shrink-0 items-center gap-0.5 font-medium">
              {star}
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
            </span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <span
                className="block h-full rounded-full bg-amber-500"
                style={{ width: `${(count / total) * 100}%` }}
              />
            </span>
            <span className="w-6 shrink-0 text-end tabular-nums">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
