import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { Reservation, Facility } from '../../types';
import { EmptyState } from '../../components/EmptyState';

const STATUSES = ['', 'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

export function AdminReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    adminService.reservations({ status: status || undefined }).then((r) => setReservations(r.data));
  }, [status]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Reservations</h1>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s || 'All statuses'}
            </option>
          ))}
        </select>
      </div>

      {reservations.length === 0 ? (
        <EmptyState title="No reservations found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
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
    </div>
  );
}
