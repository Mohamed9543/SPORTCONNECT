import { Award, Medal, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { gamificationService } from '../../services/resourceService';
import type { LeaderboardEntry } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

const MEDAL_COLORS = ['text-amber-400', 'text-slate-400', 'text-orange-600'];

export function LeaderboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    gamificationService.leaderboard().then(setEntries);
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('leaderboard.title')}</h1>
      <p className="mt-1 text-[var(--color-text-secondary)]">{t('leaderboard.subtitle')}</p>

      {entries === null ? (
        <p className="mt-6 text-[var(--color-text-secondary)]">{t('common.loading')}</p>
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
