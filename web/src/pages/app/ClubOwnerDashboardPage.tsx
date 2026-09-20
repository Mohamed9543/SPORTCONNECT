import { Building2, Calendar, Coins, MapPin, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { clubOwnerService } from '../../services/resourceService';
import type { ClubOwnerDashboard } from '../../services/resourceService';
import { useLanguage } from '../../contexts/LanguageContext';

export function ClubOwnerDashboardPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<ClubOwnerDashboard | null>(null);

  useEffect(() => {
    clubOwnerService.dashboard().then(setData);
  }, []);

  if (!data) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const stats = [
    { label: t('common.clubs'), value: data.totals.clubs, icon: Building2 },
    { label: t('common.facilities'), value: data.totals.facilities, icon: MapPin },
    { label: t('dashboard.reservations'), value: data.totals.reservations, icon: Calendar },
    { label: t('dashboard.revenue'), value: data.totals.revenue, icon: Coins },
    { label: t('dashboard.avgRating'), value: data.totals.averageRating || '—', icon: Star },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('dashboard.title')}</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <s.icon className="mx-auto h-7 w-7 text-[var(--color-primary)]" aria-hidden="true" />
            <p className="mt-1 text-xl font-bold text-[var(--color-text)]">{s.value}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{s.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('dashboard.myFacilities')}</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">{t('common.name')}</th>
                <th className="px-4 py-3">{t('dashboard.capacity')}</th>
                <th className="px-4 py-3">{t('common.rating')}</th>
                <th className="px-4 py-3">{t('common.reviews')}</th>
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
                    {t('dashboard.noFacilitiesOwned')}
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
