import { Building2, Calendar, Coins, MapPin, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { clubOwnerService } from '../../services/resourceService';
import type { ClubOwnerDashboard } from '../../services/resourceService';
import { useLanguage } from '../../contexts/LanguageContext';
import { BarChart } from '../../components/BarChart';
import { LineChart } from '../../components/charts/LineChart';

export function ClubOwnerDashboardPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<ClubOwnerDashboard | null>(null);

  useEffect(() => {
    clubOwnerService.dashboard().then(setData);
  }, []);

  if (!data) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const revenueSeries = data.series?.revenueByMonth;
  const bookingsSeries = data.series?.bookingsByDay;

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

      {(revenueSeries || bookingsSeries) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('owner.revenueByMonth')}</h2>
            {revenueSeries && revenueSeries.length > 0 ? (
              <BarChart data={revenueSeries.map((d) => ({ label: d.month.slice(2), value: d.revenue }))} />
            ) : (
              <p className="text-sm text-[var(--color-text-secondary)]">{t('owner.noData')}</p>
            )}
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('owner.bookingsByDay')}</h2>
            {bookingsSeries && bookingsSeries.length > 0 ? (
              <LineChart
                ariaLabel={t('owner.bookingsByDay')}
                color="#0284c7"
                data={bookingsSeries.map((d) => ({ label: d.date.slice(5), value: d.count }))}
              />
            ) : (
              <p className="text-sm text-[var(--color-text-secondary)]">{t('owner.noData')}</p>
            )}
          </div>
        </div>
      )}

      {(data.recentReservations || data.recentReviews) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="card p-5">
            <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('owner.recentReservations')}</h2>
            {data.recentReservations && data.recentReservations.length > 0 ? (
              <ul className="divide-y divide-[var(--color-border)]">
                {data.recentReservations.map((r) => (
                  <li key={r._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--color-text)]">
                        {r.facility?.name ?? '—'}
                      </p>
                      <p className="truncate text-xs text-[var(--color-text-secondary)]">
                        {r.user ? `${r.user.firstName} ${r.user.lastName}` : t('owner.anonymous')} ·{' '}
                        {new Date(r.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="shrink-0 text-end">
                      <p className="font-semibold text-[var(--color-text)]">{r.totalPrice}</p>
                      <span className="pill">{r.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--color-text-secondary)]">{t('owner.noData')}</p>
            )}
          </section>
          <section className="card p-5">
            <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('owner.recentReviews')}</h2>
            {data.recentReviews && data.recentReviews.length > 0 ? (
              <ul className="divide-y divide-[var(--color-border)]">
                {data.recentReviews.map((r) => (
                  <li key={r._id} className="py-2 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate font-medium text-[var(--color-text)]">
                        {r.user ? `${r.user.firstName} ${r.user.lastName}` : t('owner.anonymous')}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[var(--color-text)]">
                        <Star className="h-4 w-4 text-amber-500" aria-hidden="true" />
                        {r.rating}
                      </span>
                    </div>
                    {r.comment && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-[var(--color-text-secondary)]">{r.comment}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--color-text-secondary)]">{t('owner.noData')}</p>
            )}
          </section>
        </div>
      )}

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
