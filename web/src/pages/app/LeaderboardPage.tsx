import { Award, Medal, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { gamificationService } from '../../services/resourceService';
import type { LeaderboardEntry } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { SPORTS } from '../../theme/sports';

const MEDAL_COLORS = ['text-amber-400', 'text-slate-400', 'text-orange-600'];

export function LeaderboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  const [city, setCity] = useState('');
  const [sport, setSport] = useState('');

  useEffect(() => {
    setEntries(null);
    const handle = setTimeout(() => {
      gamificationService.leaderboard({ city: city.trim() || undefined, sport: sport || undefined }).then(setEntries);
    }, 300);
    return () => clearTimeout(handle);
  }, [city, sport]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('leaderboard.title')}</h1>
      <p className="mt-1 text-[var(--color-text-secondary)]">{t('leaderboard.subtitle')}</p>

      <div className="card mt-6 flex flex-wrap items-end gap-3 p-4">
        <label className="min-w-[10rem] flex-1">
          <span className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]">{t('discover.city')}</span>
          <input className="input" value={city} placeholder={t('discover.cityPlaceholder')} onChange={(e) => setCity(e.target.value)} />
        </label>
        <label className="min-w-[10rem] flex-1">
          <span className="mb-1 block text-xs font-semibold text-[var(--color-text-secondary)]">{t('discover.sport')}</span>
          <select className="input" value={sport} onChange={(e) => setSport(e.target.value)}>
            <option value="">{t('search.allSports')}</option>
            {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        {(city || sport) && (
          <button type="button" className="btn-secondary" onClick={() => { setCity(''); setSport(''); }}>
            {t('search.clearFilters')}
          </button>
        )}
      </div>

      {entries === null ? (
        <p className="mt-6 text-[var(--color-text-secondary)]">{t('common.loading')}</p>
      ) : entries.length === 0 ? (
        <p className="mt-6 text-[var(--color-text-secondary)]">{t('discover.noLeaders')}</p>
      ) : (
        <div className="card mt-6 divide-y divide-[var(--color-border)]">
          {entries.map((e, i) => (
            <div
              key={e._id}
              className={`flex items-center gap-4 px-5 py-3 ${e._id === user?._id ? 'bg-[var(--color-primary-light)]/20' : ''}`}
            >
              <span className="flex w-8 justify-center text-center text-lg font-bold text-[var(--color-text-secondary)]">
                {i < 3 ? (i === 0 ? <Trophy className={`h-6 w-6 ${MEDAL_COLORS[i]}`} aria-label={String(i + 1)} /> : <Medal className={`h-6 w-6 ${MEDAL_COLORS[i]}`} aria-label={String(i + 1)} />) : i + 1}
              </span>
              {e.avatar && <img src={e.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
              <span className="flex-1 font-medium text-[var(--color-text)]">
                {e.firstName} {e.lastName}
              </span>
              <span className="pill inline-flex items-center gap-1"><Award className="h-3.5 w-3.5" aria-hidden="true" /> {e.points} {t('leaderboard.pts')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
