import { useEffect, useState } from 'react';
import { ExportCsvButton } from './ExportCsvButton';
import type { CsvColumn } from '../../utils/csv';
import { adminService } from '../../services/resourceService';
import type { EventItem, PaginationMeta } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Pagination } from '../../components/Pagination';
import { useToast } from '../../contexts/ToastContext';
import { EmptyState } from '../../components/EmptyState';
import { useLanguage } from '../../contexts/LanguageContext';

const EVENT_COLUMNS: CsvColumn<EventItem>[] = [
  { header: 'id', value: (e) => e._id },
  { header: 'title', value: (e) => e.title },
  { header: 'sport', value: (e) => e.sport },
  { header: 'address', value: (e) => e.address },
  { header: 'date', value: (e) => e.date },
  { header: 'startTime', value: (e) => e.startTime },
  { header: 'participants', value: (e) => e.participants.length },
  { header: 'maxParticipants', value: (e) => e.maxParticipants },
];

export function AdminEventsPage() {
  const { t } = useLanguage();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<EventItem | null>(null);
  const { toast } = useToast();

  function load() {
    adminService.events({ page }).then((r) => {
      setEvents(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(load, [page]);

  async function confirmDelete() {
    if (!target) return;
    await adminService.deleteEvent(target._id);
    toast(t('admin.events.toastRemoved'));
    setTarget(null);
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.events.title')}</h1>
        <ExportCsvButton resource="events" rows={events} columns={EVENT_COLUMNS} />
      </div>

      {events.length === 0 ? (
        <div className="mt-6">
          <EmptyState title={t('admin.events.emptyTitle')} />
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">{t('admin.common.titleColumn')}</th>
                <th className="px-4 py-3">{t('admin.common.sport')}</th>
                <th className="px-4 py-3">{t('common.date')}</th>
                <th className="px-4 py-3">{t('admin.common.participants')}</th>
                <th className="px-4 py-3">{t('admin.common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">{e.title}</td>
                  <td className="px-4 py-3">
                    <span className="pill">{e.sport}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {e.date} · {e.startTime}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {e.participants.length}
                    {e.maxParticipants ? ` / ${e.maxParticipants}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setTarget(e)} className="text-xs font-semibold text-[var(--color-error)]">
                      {t('common.delete')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} page={page} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(target)}
        title={t('admin.events.confirmTitle')}
        description={t('admin.common.actionCannotBeUndone')}
        confirmLabel={t('common.delete')}
        danger
        onCancel={() => setTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
