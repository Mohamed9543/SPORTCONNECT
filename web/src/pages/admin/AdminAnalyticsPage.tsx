import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { AdminAnalytics } from '../../services/resourceService';
import { useLanguage } from '../../contexts/LanguageContext';

const CARDS: Array<{ key: keyof AdminAnalytics; labelKey: string; icon: string; suffix?: string }> = [
  { key: 'dau', labelKey: 'admin.analytics.dau', icon: '📈' },
  { key: 'mau', labelKey: 'admin.analytics.mau', icon: '📊' },
  { key: 'newUsersThisWeek', labelKey: 'admin.analytics.newUsersWeek', icon: '🆕' },
  { key: 'totalUsers', labelKey: 'admin.analytics.totalUsers', icon: '👥' },
  { key: 'activeThisWeek', labelKey: 'admin.analytics.activeWeek', icon: '⚡' },
  { key: 'totalReservations', labelKey: 'admin.analytics.totalReservations', icon: '📅' },
  { key: 'totalActivities', labelKey: 'admin.analytics.totalActivities', icon: '🏃' },
  { key: 'retentionRate', labelKey: 'admin.analytics.retentionRate', icon: '🔁', suffix: '%' },
  { key: 'cancellationRate', labelKey: 'admin.analytics.cancellationRate', icon: '❌', suffix: '%' },
];

export function AdminAnalyticsPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<AdminAnalytics | null>(null);

  useEffect(() => {
    adminService.analytics().then(setData);
  }, []);

  if (!data) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('admin.analytics.title')}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{t('admin.analytics.subtitle')}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
        {CARDS.map((c) => (
          <div key={c.key} className="card p-5">
            <p className="text-2xl">{c.icon}</p>
            <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">
              {data[c.key]}
              {c.suffix || ''}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">{t(c.labelKey)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
