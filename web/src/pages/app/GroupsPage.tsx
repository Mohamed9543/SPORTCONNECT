import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { groupsService } from '../../services/resourceService';
import type { GroupItem } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { SPORT_ICONS } from '../../theme/sports';
import { EmptyState } from '../../components/EmptyState';

export function GroupsPage() {
  const { t } = useLanguage();
  const [groups, setGroups] = useState<GroupItem[] | null>(null);

  useEffect(() => {
    groupsService.list({}).then((r) => setGroups(r.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('groups.title')}</h1>
      <p className="mt-1 text-[var(--color-text-secondary)]">{t('groups.subtitle')}</p>

      {groups === null ? (
        <div className="mt-6 text-[var(--color-text-secondary)]">{t('common.loading')}</div>
      ) : groups.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t('groups.noGroupsYet')} />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <Link key={g._id} to={`/app/groups/${g._id}`} className="card overflow-hidden transition hover:shadow-md">
              <div className="h-28 w-full overflow-hidden bg-black/5 dark:bg-white/10">
                <img src={g.image} alt={g.name} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1 p-4">
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {SPORT_ICONS[g.sport]} {g.sport}
                </p>
                <h3 className="font-semibold text-[var(--color-text)]">{g.name}</h3>
                <p className="flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"><Users className="h-4 w-4" aria-hidden="true" /> {g.memberCount} {t('groups.membersCount')}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
