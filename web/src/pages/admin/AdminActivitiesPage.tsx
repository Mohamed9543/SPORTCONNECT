import { useEffect, useState } from 'react';
import { ExportCsvButton } from './ExportCsvButton';
import type { CsvColumn } from '../../utils/csv';
import { adminService } from '../../services/resourceService';
import type { Activity, PaginationMeta } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../contexts/ToastContext';
import { useLanguage } from '../../contexts/LanguageContext';

const ACTIVITY_COLUMNS: CsvColumn<Activity>[] = [
  { header: 'id', value: (a) => a._id },
  { header: 'title', value: (a) => a.title },
  { header: 'sport', value: (a) => a.sport },
  { header: 'organizer', value: (a) => (typeof a.organizer === 'string' ? a.organizer : `${a.organizer.firstName} ${a.organizer.lastName}`) },
  { header: 'date', value: (a) => a.date },
  { header: 'startTime', value: (a) => a.startTime },
  { header: 'endTime', value: (a) => a.endTime },
  { header: 'participants', value: (a) => a.participants.length },
  { header: 'maxParticipants', value: (a) => a.maxParticipants },
  { header: 'price', value: (a) => a.price },
  { header: 'status', value: (a) => a.status },
];

export function AdminActivitiesPage() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Activity | null>(null);

  function load() {
    adminService.activities({ page }).then((r) => {
      setActivities(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(load, [page]);

  async function confirmRemove() {
    if (!target) return;
    await adminService.deleteActivity(target._id);
    toast(t('admin.activities.toastRemoved'));
    setTarget(null);
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.activities.title')}</h1>
        <ExportCsvButton resource="activities" rows={activities} columns={ACTIVITY_COLUMNS} />
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">{t('admin.common.titleColumn')}</th>
              <th className="px-4 py-3">{t('admin.activities.organizer')}</th>
              <th className="px-4 py-3">{t('admin.common.participants')}</th>
              <th className="px-4 py-3">{t('common.date')}</th>
              <th className="px-4 py-3">{t('admin.common.status')}</th>
              <th className="px-4 py-3">{t('admin.common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((a) => {
              const organizer = typeof a.organizer === 'string' ? null : a.organizer;
              return (
                <tr key={a._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">{a.title}</td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {organizer ? `${organizer.firstName} ${organizer.lastName}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {a.participants.length} / {a.maxParticipants}
                  </td>
                  <td className="px-4 py-3">{a.date}</td>
                  <td className="px-4 py-3">
                    <span className="pill">{a.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setTarget(a)} className="text-xs font-semibold text-red-600">
                      {t('admin.activities.remove')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} page={page} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(target)}
        title={t('admin.activities.confirmTitle')}
        description={t('admin.common.actionCannotBeUndone')}
        confirmLabel={t('admin.activities.remove')}
        danger
        onCancel={() => setTarget(null)}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
