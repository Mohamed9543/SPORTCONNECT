import { CalendarPlus, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { reservationsService, reviewsService, calendarService } from '../../services/resourceService';
import type { Reservation, Facility } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { EmptyState } from '../../components/EmptyState';
import { getApiErrorMessage } from '../../services/api';

function isPast(reservation: Reservation): boolean {
  return new Date(`${reservation.date}T${reservation.endTime}`) < new Date();
}

export function BookingsPage() {
  const { t } = useLanguage();
  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const [reviewFor, setReviewFor] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');

  function load() {
    reservationsService.list().then(setReservations);
  }

  useEffect(load, []);

  if (reservations === null) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const upcoming = reservations.filter((r) => !isPast(r) && r.status !== 'CANCELLED');
  const past = reservations.filter((r) => isPast(r) || r.status === 'CANCELLED');

  async function cancelReservation(id: string) {
    try {
      await reservationsService.cancel(id);
      load();
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    }
  }

  async function submitReview(reservationId: string, facilityId: string) {
    try {
      await reviewsService.create({ targetType: 'Facility', targetId: facilityId, reservation: reservationId, rating, comment });
      setReviewFor(null);
      setComment('');
      setMessage(t('bookings.reviewThanks'));
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('bookings.title')}</h1>
      {message && <p className="text-sm font-medium text-[var(--color-primary)]">{message}</p>}

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('common.upcoming')}</h2>
        {upcoming.length === 0 ? (
          <EmptyState title={t('bookings.noUpcoming')} description={t('bookings.noUpcomingDesc')} />
        ) : (
          <div className="space-y-3">
            {upcoming.map((r) => {
              const facility = typeof r.facility === 'string' ? null : (r.facility as Facility);
              return (
                <div key={r._id} className="card flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-semibold text-[var(--color-text)]">{facility?.name || t('common.facility')}</p>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                      {r.date} · {r.startTime} - {r.endTime}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[var(--color-text-secondary)]">{r.bookingCode}</p>
                    <span className="pill mt-1">{r.status}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => calendarService.downloadIcs('reservation', r._id)}
                      className="btn-secondary"
                      title={t('common.addToCalendar')}
                      aria-label={t('common.addToCalendar')}
                    >
                      <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button onClick={() => cancelReservation(r._id)} className="btn-secondary">
                      {t('common.cancel')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('common.past')}</h2>
        {past.length === 0 ? (
          <EmptyState title={t('bookings.noPast')} />
        ) : (
          <div className="space-y-3">
            {past.map((r) => {
              const facility = typeof r.facility === 'string' ? null : (r.facility as Facility);
              return (
                <div key={r._id} className="card space-y-3 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-[var(--color-text)]">{facility?.name || t('common.facility')}</p>
                      <p className="text-sm text-[var(--color-text-secondary)]">
                        {r.date} · {r.startTime} - {r.endTime}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[var(--color-text-secondary)]">{r.bookingCode}</p>
                      <span className="pill mt-1">{r.status}</span>
                    </div>
                    {r.status !== 'CANCELLED' && facility && (
                      <button
                        onClick={() => setReviewFor(reviewFor === r._id ? null : r._id)}
                        className="btn-secondary"
                      >
                        {t('bookings.leaveReview')}
                      </button>
                    )}
                  </div>

                  {reviewFor === r._id && facility && (
                    <div className="space-y-2 border-t border-[var(--color-border)] pt-3">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            onClick={() => setRating(n)}
                            aria-label={`${n} stars`}
                            className={n <= rating ? 'text-amber-500' : 'text-slate-300'}
                          >
                            <Star className="h-5 w-5 fill-current" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                      <textarea
                        className="input"
                        rows={2}
                        placeholder={t('bookings.reviewPlaceholder')}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                      <button onClick={() => submitReview(r._id, facility._id)} className="btn-primary">
                        {t('bookings.submitReview')}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
