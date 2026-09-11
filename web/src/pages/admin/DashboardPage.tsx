import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { AdminStats } from '../../services/resourceService';
import { BarChart } from '../../components/BarChart';

const STAT_LABELS: Array<{ key: keyof AdminStats['totals']; label: string; icon: string }> = [
  { key: 'users', label: 'Users', icon: '👤' },
  { key: 'clubs', label: 'Clubs', icon: '🏟️' },
  { key: 'facilities', label: 'Facilities', icon: '📍' },
  { key: 'activities', label: 'Activities', icon: '🏃' },
  { key: 'reservations', label: 'Reservations', icon: '📅' },
  { key: 'events', label: 'Events', icon: '🎉' },
  { key: 'revenue', label: 'Revenue (DT)', icon: '💰' },
];

export function DashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    adminService.stats().then(setStats);
  }, []);

  if (!stats) return <div className="text-center text-[var(--color-text-secondary)]">Loading...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Admin Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
        {STAT_LABELS.map((s) => (
          <div key={s.key} className="card p-4 text-center">
            <p className="text-2xl">{s.icon}</p>
            <p className="mt-1 text-xl font-bold text-[var(--color-text)]">{stats.totals[s.key]}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 font-bold text-[var(--color-text)]">Users growth</h2>
          <BarChart data={stats.charts.usersGrowth.map((d) => ({ label: d._id.slice(5), value: d.count }))} />
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold text-[var(--color-text)]">Bookings per day</h2>
          <BarChart
            data={stats.charts.bookingsPerDay.map((d) => ({ label: d._id.slice(5), value: d.count }))}
            color="#0284c7"
          />
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold text-[var(--color-text)]">Popular sports</h2>
          <BarChart
            data={stats.charts.popularSports.map((d) => ({ label: d._id, value: d.count }))}
            color="#ea580c"
          />
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold text-[var(--color-text)]">Most active locations</h2>
          <BarChart
            data={stats.charts.activeCities.map((d) => ({ label: d._id, value: d.count }))}
            color="#7c3aed"
          />
        </div>
      </div>
    </div>
  );
}
