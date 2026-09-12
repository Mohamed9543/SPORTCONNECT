import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { Reservation, Facility, PaginationMeta } from '../../types';
import { EmptyState } from '../../components/EmptyState';
import { Pagination } from '../../components/Pagination';

const STATUSES = ['', 'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

export function AdminReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const handle = setTimeout(() => {
      adminService.reservations({ status: status || undefined, search: search || undefined, page }).then((r) => {
        setReservations(r.data);
        setMeta(r.meta);
      });
    }, 300);
    return () => clearTimeout(handle);
  }, [status, search, page]);

  useEffect(() => setPage(1), [status, search]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Reservations</h1>
        <div className="flex flex-wrap gap-3">
          <input
            className="input max-w-xs"
            placeholder="Search by code, user or facility..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s || 'All statuses'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {reservations.length === 0 ? (
        <EmptyState title="No reservations found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Facility</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => {
                const user = r.user as any;
                const facility = typeof r.facility === 'string' ? null : (r.facility as Facility);
                return (
                  <tr key={r._id} className="border-b border-[var(--color-border)] last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-[var(--color-text-secondary)]">{r.bookingCode}</td>
                    <td className="px-4 py-3 text-[var(--color-text)]">
                      {user?.firstName ? `${user.firstName} ${user.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">{facility?.name || '—'}</td>
                    <td className="px-4 py-3">
                      {r.date} · {r.startTime}
                    </td>
                    <td className="px-4 py-3">{r.price} DT</td>
                    <td className="px-4 py-3">
                      <span className="pill">{r.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} page={page} onPageChange={setPage} />
    </div>
  );
}
