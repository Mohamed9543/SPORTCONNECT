import { CheckCircle2, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { SPORTS } from '../../theme/sports';

export type SortKey = '' | 'rating' | 'distance' | 'newest' | 'price';

export interface DiscoverFilters {
  sport: string;
  distance: number;
  maxPrice: string;
  minRating: number;
  verified: boolean;
  skillLevel: string;
  sort: SortKey;
}

export const DEFAULT_FILTERS: DiscoverFilters = {
  sport: '',
  distance: 25,
  maxPrice: '',
  minRating: 0,
  verified: false,
  skillLevel: '',
  sort: '',
};

export function countActiveFilters(f: DiscoverFilters): number {
  return [f.sport, f.maxPrice, f.minRating > 0, f.verified, f.skillLevel, f.sort, f.distance !== DEFAULT_FILTERS.distance].filter(Boolean).length;
}

const DISTANCES = [1, 5, 10, 25, 50];
const RATINGS = [0, 3, 3.5, 4, 4.5];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'];
const SORTS: Exclude<SortKey, ''>[] = ['rating', 'distance', 'newest', 'price'];

interface Props {
  filters: DiscoverFilters;
  onChange: (f: DiscoverFilters) => void;
  onClear: () => void;
  resultCount: number | null;
}

function Fields({ filters, onChange }: Pick<Props, 'filters' | 'onChange'>) {
  const { t } = useLanguage();
  const set = <K extends keyof DiscoverFilters>(k: K, v: DiscoverFilters[K]) => onChange({ ...filters, [k]: v });
  const label = 'mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]';
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label>
        <span className={label}>{t('discover.sport')}</span>
        <select className="input" value={filters.sport} onChange={(e) => set('sport', e.target.value)}>
          <option value="">{t('search.allSports')}</option>
          {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label>
        <span className={label}>{t('discover.distance')}</span>
        <select className="input" value={filters.distance} onChange={(e) => set('distance', Number(e.target.value))}>
          {DISTANCES.map((d) => <option key={d} value={d}>{t('search.within')} {d} km</option>)}
        </select>
      </label>
      <label>
        <span className={label}>{t('discover.sortBy')}</span>
        <select className="input" value={filters.sort} onChange={(e) => set('sort', e.target.value as SortKey)}>
          <option value="">{t('discover.sort.default')}</option>
          {SORTS.map((s) => <option key={s} value={s}>{t(`discover.sort.${s}`)}</option>)}
        </select>
      </label>
      <label>
        <span className={label}>{t('discover.maxPrice')}</span>
        <input
          className="input"
          type="number"
          min={0}
          inputMode="numeric"
          placeholder={t('discover.anyPrice')}
          value={filters.maxPrice}
          onChange={(e) => set('maxPrice', e.target.value)}
        />
      </label>
      <label>
        <span className={label}>{t('discover.minRating')}</span>
        <select className="input" value={filters.minRating} onChange={(e) => set('minRating', Number(e.target.value))}>
          {RATINGS.map((r) => <option key={r} value={r}>{r === 0 ? t('discover.anyRating') : `${r}+`}</option>)}
        </select>
      </label>
      <label>
        <span className={label}>{t('discover.skillLevel')}</span>
        <select className="input" value={filters.skillLevel} onChange={(e) => set('skillLevel', e.target.value)}>
          <option value="">{t('discover.anyLevel')}</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[var(--color-text)]">
        <input type="checkbox" checked={filters.verified} onChange={(e) => set('verified', e.target.checked)} className="h-4 w-4" />
        <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
        {t('discover.verifiedOnly')}
      </label>
    </div>
  );
}

export function FilterPanel({ filters, onChange, onClear, resultCount }: Props) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const active = countActiveFilters(filters);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="card p-4">
      <div className="hidden md:block">
        <Fields filters={filters} onChange={onChange} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 md:mt-4">
        <button type="button" className="btn-secondary md:hidden" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> {t('discover.filters')}
          {active > 0 && <span className="pill">{active}</span>}
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-[var(--color-text)]" aria-live="polite">
            {resultCount === null ? t('common.loading') : t('discover.results').replace('{n}', String(resultCount))}
          </span>
          {active > 0 && (
            <button type="button" className="btn-secondary !px-3 !py-1.5 text-sm" onClick={onClear}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('search.clearFilters')}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={t('discover.filters')}>
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 end-0 flex w-[min(24rem,100%)] flex-col bg-[var(--color-surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] p-4">
              <h2 className="font-bold text-[var(--color-text)]">{t('discover.filters')}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label={t('discover.close')} className="rounded-lg p-1 text-[var(--color-text)]">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Fields filters={filters} onChange={onChange} />
            </div>
            <div className="flex gap-2 border-t border-[var(--color-border)] p-4">
              <button type="button" className="btn-secondary flex-1" onClick={onClear}>{t('search.clearFilters')}</button>
              <button type="button" className="btn-primary flex-1" onClick={() => setOpen(false)}>
                {resultCount === null ? t('discover.apply') : t('discover.showResults').replace('{n}', String(resultCount))}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
