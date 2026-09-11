import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { AdminAnalytics } from '../../services/resourceService';

const CARDS: Array<{ key: keyof AdminAnalytics; label: string; icon: string; suffix?: string }> = [
  { key: 'dau', label: 'Daily active users', icon: '📈' },
  { key: 'mau', label: 'Monthly active users', icon: '📊' },
  { key: 'newUsersThisWeek', label: 'New users this week', icon: '🆕' },
  { key: 'totalUsers', label: 'Total users', icon: '👥' },
  { key: 'activeThisWeek', label: 'Active this week', icon: '⚡' },
  { key: 'totalReservations', label: 'Total reservations', icon: '📅' },
  { key: 'totalActivities', label: 'Total activities', icon: '🏃' },
  { key: 'retentionRate', label: 'Weekly retention', icon: '🔁', suffix: '%' },
  { key: 'cancellationRate', label: 'Cancellation rate', icon: '❌', suffix: '%' },
];

export function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);

  useEffect(() => {
    adminService.analytics().then(setData);
  }, []);

  if (!data) return <div className="text-center text-[var(--color-text-secondary)]">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Analytics</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Real usage metrics computed from live database activity.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
        {CARDS.map((c) => (
          <div key={c.key} className="card p-5">
            <p className="text-2xl">{c.icon}</p>
            <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">
              {data[c.key]}
              {c.suffix || ''}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
