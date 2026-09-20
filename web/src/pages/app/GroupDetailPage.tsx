import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { groupsService } from '../../services/resourceService';
import type { GroupItem, User } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getApiErrorMessage } from '../../services/api';

interface Member {
  _id: string;
  user: User;
  role: string;
}

export function GroupDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [group, setGroup] = useState<GroupItem | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [error, setError] = useState('');

  function load() {
    groupsService.get(id).then((data) => {
      setGroup(data.group);
      setMembers(data.members as Member[]);
    });
  }

  useEffect(load, [id]);

  if (!group) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const isMember = members.some((m) => m.user?._id === user?._id);

  async function handleToggleMembership() {
    setError('');
    try {
      if (isMember) await groupsService.leave(id);
      else await groupsService.join(id);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/app/groups" className="text-sm text-[var(--color-text-secondary)]">
        ← {t('common.back')}
      </Link>

      <div className="overflow-hidden rounded-2xl">
        <img src={group.image} alt={group.name} className="h-48 w-full object-cover" />
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">{group.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"><Users className="h-4 w-4" aria-hidden="true" /> {group.memberCount} {t('groups.membersCount')} · {group.city}</p>
        </div>
        <button onClick={handleToggleMembership} className={isMember ? 'btn-secondary' : 'btn-primary'}>
          {isMember ? t('groups.leave') : t('groups.join')}
        </button>
      </div>

      {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}

      <p className="text-sm text-[var(--color-text-secondary)]">{group.description}</p>

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('groups.membersHeading')}</h2>
        <div className="flex flex-wrap gap-3">
          {members.map((m) => (
            <div key={m._id} className="flex items-center gap-2 rounded-xl bg-[var(--color-surface)] px-3 py-2 shadow-sm">
              {m.user?.avatar && <img src={m.user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />}
              <span className="text-sm font-medium text-[var(--color-text)]">
                {m.user?.firstName} {m.user?.lastName}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
