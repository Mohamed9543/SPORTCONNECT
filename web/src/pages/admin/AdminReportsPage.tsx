import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { ReportItem } from '../../services/resourceService';
import type { PaginationMeta } from '../../types';
import { Pagination } from '../../components/Pagination';
import { EmptyState } from '../../components/EmptyState';

const STATUSES = ['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'];

export function AdminReportsPage() {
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
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Reports</h1>
        <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {reports.length === 0 ? (
        <EmptyState title="No reports" description="Nothing has been reported yet." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Reporter</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Change status</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {r.reporter ? `${r.reporter.firstName} ${r.reporter.lastName}` : 'Deleted user'}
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
                          {s}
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
