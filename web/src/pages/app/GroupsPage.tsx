import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { groupsService } from '../../services/resourceService';
import type { GroupItem } from '../../types';
import { SPORT_ICONS } from '../../theme/sports';
import { EmptyState } from '../../components/EmptyState';

export function GroupsPage() {
  const [groups, setGroups] = useState<GroupItem[] | null>(null);

  useEffect(() => {
    groupsService.list({}).then((r) => setGroups(r.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Groups</h1>
      <p className="mt-1 text-[var(--color-text-secondary)]">Find your sports community.</p>

      {groups === null ? (
        <div className="mt-6 text-slate-400">Loading...</div>
      ) : groups.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No groups yet" />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <Link key={g._id} to={`/app/groups/${g._id}`} className="card overflow-hidden transition hover:shadow-md">
              <div className="h-28 w-full overflow-hidden bg-slate-100">
                <img src={g.image} alt={g.name} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1 p-4">
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {SPORT_ICONS[g.sport]} {g.sport}
                </p>
                <h3 className="font-semibold text-slate-900">{g.name}</h3>
                <p className="text-sm text-[var(--color-text-secondary)]">👥 {g.memberCount} members</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
