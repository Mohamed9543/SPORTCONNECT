import { useEffect, useState } from 'react';
import { ExportCsvButton } from './ExportCsvButton';
import type { CsvColumn } from '../../utils/csv';
import { adminService } from '../../services/resourceService';
import type { ReportItem } from '../../services/resourceService';
import type { PaginationMeta } from '../../types';
import { Pagination } from '../../components/Pagination';
import { EmptyState } from '../../components/EmptyState';
import { useLanguage } from '../../contexts/LanguageContext';

const STATUSES = ['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'];
const STATUS_KEYS: Record<string, string> = {
  PENDING: 'admin.status.pending',
  REVIEWING: 'admin.status.reviewing',
  RESOLVED: 'admin.status.resolved',
  REJECTED: 'admin.status.rejected',
};

const REPORT_COLUMNS: CsvColumn<ReportItem>[] = [
  { header: 'reporter', value: (r) => (r.reporter ? `${r.reporter.firstName} ${r.reporter.lastName}` : '') },
  { header: 'reporterEmail', value: (r) => r.reporter?.email },
  { header: 'targetType', value: (r) => r.targetType },
  { header: 'targetId', value: (r) => r.targetId },
  { header: 'reason', value: (r) => r.reason },
  { header: 'description', value: (r) => r.description },
  { header: 'status', value: (r) => r.status },
  { header: 'createdAt', value: (r) => r.createdAt },
];

export function AdminReportsPage() {
  const { t } = useLanguage();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  function load() {
    adminService.reports({ status: statusFilter || undefined, page }).then((r) => {
      setReports(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(load, [statusFilter, page]);
  useEffect(() => setPage(1), [statusFilter]);

  async function updateStatus(id: string, status: string) {
    await adminService.updateReportStatus(id, status);
    load();
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.reports.title')}</h1>
        <div className="flex flex-wrap gap-3">
          <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">{t('admin.common.allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(STATUS_KEYS[s])}
              </option>
            ))}
          </select>
          <ExportCsvButton resource="reports" rows={reports} columns={REPORT_COLUMNS} />
        </div>
      </div>

      {reports.length === 0 ? (
        <EmptyState title={t('admin.reports.emptyTitle')} description={t('admin.reports.emptyDesc')} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">{t('admin.reports.reporter')}</th>
                <th className="px-4 py-3">{t('admin.common.target')}</th>
                <th className="px-4 py-3">{t('admin.reports.reason')}</th>
                <th className="px-4 py-3">{t('admin.common.status')}</th>
                <th className="px-4 py-3">{t('admin.common.changeStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {r.reporter ? `${r.reporter.firstName} ${r.reporter.lastName}` : t('admin.common.deletedUser')}
                  </td>
                  <td className="px-4 py-3">
                    <span className="pill">{r.targetType}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">
                    {r.reason}
                    {r.description && <p className="text-xs text-[var(--color-text-secondary)]">{r.description}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="pill">{r.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="input w-auto py-1 text-xs"
                      value={r.status}
                      onChange={(e) => updateStatus(r._id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {t(STATUS_KEYS[s])}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} page={page} onPageChange={setPage} />
    </div>
  );
}
