import { useEffect, useState } from 'react';
import { ExportCsvButton } from './ExportCsvButton';
import type { CsvColumn } from '../../utils/csv';
import { BadgeCheck } from 'lucide-react';
import { adminService } from '../../services/resourceService';
import type { Club, PaginationMeta } from '../../types';
import { Pagination } from '../../components/Pagination';
import { useLanguage } from '../../contexts/LanguageContext';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];
const STATUS_KEYS: Record<string, string> = {
  PENDING: 'admin.status.pending',
  APPROVED: 'admin.status.approved',
  REJECTED: 'admin.status.rejected',
  SUSPENDED: 'admin.status.suspended',
};

const CLUB_COLUMNS: CsvColumn<Club>[] = [
  { header: 'id', value: (c) => c._id },
  { header: 'name', value: (c) => c.name },
  { header: 'sports', value: (c) => c.sports },
  { header: 'address', value: (c) => c.address },
  { header: 'phone', value: (c) => c.phone },
  { header: 'email', value: (c) => c.email },
  { header: 'rating', value: (c) => c.rating },
  { header: 'reviewCount', value: (c) => c.reviewCount },
  { header: 'status', value: (c) => c.status },
  { header: 'verified', value: (c) => c.verified },
];

export function AdminClubsPage() {
  const { t } = useLanguage();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  function load() {
    adminService.clubs({ search: search || undefined, status: status || undefined, page }).then((r) => {
      setClubs(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(() => {
    const handle = setTimeout(load, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, page]);

  useEffect(() => setPage(1), [search, status]);

  async function updateStatus(id: string, next: string) {
    await adminService.moderateClub(id, next);
    load();
  }

  async function toggleVerified(id: string, verified: boolean) {
    await adminService.setClubVerified(id, verified);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.clubs.title')}</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder={t('admin.clubs.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t('admin.common.allStatuses')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(STATUS_KEYS[s])}
            </option>
          ))}
        </select>
        <ExportCsvButton resource="clubs" rows={clubs} columns={CLUB_COLUMNS} />
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">{t('common.name')}</th>
              <th className="px-4 py-3">{t('admin.clubs.sports')}</th>
              <th className="px-4 py-3">{t('common.rating')}</th>
              <th className="px-4 py-3">{t('admin.common.status')}</th>
              <th className="px-4 py-3">{t('admin.common.changeStatus')}</th>
              <th className="px-4 py-3">{t('admin.common.verified')}</th>
            </tr>
          </thead>
          <tbody>
            {clubs.map((c) => (
              <tr key={c._id} className="border-b border-[var(--color-border)] last:border-0">
                <td className="px-4 py-3 font-medium text-[var(--color-text)]">{c.name}</td>
                <td className="px-4 py-3 text-[var(--color-text-secondary)]">{c.sports.join(', ')}</td>
                <td className="px-4 py-3">{c.rating.toFixed(1)}</td>
                <td className="px-4 py-3">
                  <span className="pill">{c.status}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    className="input w-auto py-1 text-xs"
                    value={c.status}
                    onChange={(e) => updateStatus(c._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t(STATUS_KEYS[s])}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleVerified(c._id, !c.verified)}
                    className={`pill ${c.verified ? 'bg-[var(--color-primary)] text-white' : ''}`}
                  >
                    {c.verified ? (
                      <span className="inline-flex items-center gap-1">
                        <BadgeCheck size={14} aria-hidden="true" />
                        {t('admin.common.verifiedBadge')}
                      </span>
                    ) : (
                      t('admin.common.markVerified')
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} page={page} onPageChange={setPage} />
    </div>
  );
}
