import { useEffect, useState } from 'react';
import { TrendingUp, BarChart3, UserPlus, Users, Zap, CalendarDays, Activity, Repeat, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { adminService } from '../../services/resourceService';
import type { AdminAnalytics } from '../../services/resourceService';
import { useLanguage } from '../../contexts/LanguageContext';

const CARDS: Array<{ key: keyof AdminAnalytics; labelKey: string; icon: LucideIcon; suffix?: string }> = [
  { key: 'dau', labelKey: 'admin.analytics.dau', icon: TrendingUp },
  { key: 'mau', labelKey: 'admin.analytics.mau', icon: BarChart3 },
  { key: 'newUsersThisWeek', labelKey: 'admin.analytics.newUsersWeek', icon: UserPlus },
  { key: 'totalUsers', labelKey: 'admin.analytics.totalUsers', icon: Users },
  { key: 'activeThisWeek', labelKey: 'admin.analytics.activeWeek', icon: Zap },
  { key: 'totalReservations', labelKey: 'admin.analytics.totalReservations', icon: CalendarDays },
  { key: 'totalActivities', labelKey: 'admin.analytics.totalActivities', icon: Activity },
  { key: 'retentionRate', labelKey: 'admin.analytics.retentionRate', icon: Repeat, suffix: '%' },
  { key: 'cancellationRate', labelKey: 'admin.analytics.cancellationRate', icon: XCircle, suffix: '%' },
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
            <c.icon size={28} aria-hidden="true" className="text-[var(--color-primary)]" />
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
