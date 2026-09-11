import { useEffect, useState } from 'react';
import { clubOwnerService } from '../../services/resourceService';
import type { ClubOwnerDashboard } from '../../services/resourceService';

export function ClubOwnerDashboardPage() {
  const [data, setData] = useState<ClubOwnerDashboard | null>(null);

  useEffect(() => {
    clubOwnerService.dashboard().then(setData);
  }, []);

  if (!data) return <div className="text-center text-[var(--color-text-secondary)]">Loading...</div>;

  const stats = [
    { label: 'Clubs', value: data.totals.clubs, icon: '🏟️' },
    { label: 'Facilities', value: data.totals.facilities, icon: '📍' },
    { label: 'Reservations', value: data.totals.reservations, icon: '📅' },
    { label: 'Revenue (DT)', value: data.totals.revenue, icon: '💰' },
    { label: 'Avg rating', value: data.totals.averageRating || '—', icon: '⭐' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Club Owner Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <p className="text-2xl">{s.icon}</p>
            <p className="mt-1 text-xl font-bold text-[var(--color-text)]">{s.value}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{s.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">My facilities</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Reviews</th>
              </tr>
            </thead>
            <tbody>
              {data.facilities.map((f) => (
                <tr key={f._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">{f.name}</td>
                  <td className="px-4 py-3">{f.capacity}</td>
                  <td className="px-4 py-3">{f.rating.toFixed(1)}</td>
                  <td className="px-4 py-3">{f.reviewCount}</td>
                </tr>
              ))}
              {data.facilities.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[var(--color-text-secondary)]">
                    You don't own any facilities yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
