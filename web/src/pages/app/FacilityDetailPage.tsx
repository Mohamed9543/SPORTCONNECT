import { MapPin, Heart, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  facilitiesService,
  favoritesService,
  reviewsService,
  reservationsService,
} from '../../services/resourceService';
import type { Facility, Slot, Review, Favorite, Reservation } from '../../types';
import { RatingStars } from '../../components/RatingStars';
import { ErrorState } from '../../components/ErrorState';
import { ReportButton } from '../../components/ReportButton';
import { ShareButton } from '../../components/ShareButton';
import { VerifiedBadge } from '../../components/VerifiedBadge';
import { BookingSummary } from '../../components/booking/BookingSummary';
import { BookingSuccess } from '../../components/booking/BookingSuccess';
import { RatingDistribution } from '../../components/reviews/RatingDistribution';
import { getApiErrorMessage } from '../../services/api';

function nextDays(count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export function FacilityDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [date, setDate] = useState(nextDays(1)[0]);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [booking, setBooking] = useState<string | null>(null);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  function load() {
    setError(false);
    facilitiesService.get(id).then(setFacility).catch(() => setError(true));
    reviewsService.listForTarget(id).then(setReviews);
    favoritesService.list().then(setFavorites);
  }

  useEffect(load, [id]);

  useEffect(() => {
    setSlots(null);
    setSelected(null);
    facilitiesService.slots(id, date).then(setSlots);
  }, [id, date]);

  if (error) return <ErrorState onRetry={load} />;
  if (!facility) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const favorite = favorites.find((f) => f.targetType === 'Facility' && f.targetId === id);

  async function toggleFavorite() {
    if (favorite) await favoritesService.remove(favorite._id);
    else await favoritesService.add('Facility', id);
    favoritesService.list().then(setFavorites);
  }

  async function bookSlot(slotId: string) {
    setBooking(slotId);
    setMessage('');
    try {
      const reservation = await reservationsService.create(id, slotId);
      setConfirmed(reservation);
      setSelected(null);
      facilitiesService.slots(id, date).then(setSlots);
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    } finally {
      setBooking(null);
    }
  }

  if (confirmed) {
    return (
      <BookingSuccess
        code={confirmed.bookingCode}
        onViewBookings={() => navigate('/app/bookings')}
        onBack={() => setConfirmed(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/app/search" className="text-sm text-[var(--color-text-secondary)]">
        ← {t('common.back')}
      </Link>

      <div className="overflow-hidden rounded-2xl">
        <img src={facility.photos[0]} alt={facility.name} className="h-56 w-full object-cover sm:h-72" />
      </div>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--color-text)]">{facility.name}</h1>
            {facility.verified && <VerifiedBadge size="md" />}
          </div>
          <div className="mt-2 flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
            <RatingStars rating={facility.rating} size="md" />
            <span>{facility.reviewCount} {t('common.reviewsCount')}</span>
            <span>·</span>
            <span>{facility.sport}</span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"><MapPin className="h-4 w-4" aria-hidden="true" /> {facility.address}</p>
          <p className="mt-1 text-sm font-semibold text-[var(--color-primary)]">{facility.pricePerHour} {t('facility.dtPerHour')}</p>
          <div className="mt-2 flex items-center gap-3">
            <ReportButton targetType="Facility" targetId={id} />
            <ShareButton title={facility.name} text={`Check out ${facility.name} on SportConnect`} />
          </div>
        </div>
        <button onClick={toggleFavorite} className="btn-secondary" aria-pressed={Boolean(favorite)}>
          <>{favorite ? <Heart className="h-4 w-4 fill-current" aria-hidden="true" /> : <Heart className="h-4 w-4" aria-hidden="true" />} {favorite ? t('common.saved') : t('common.save')}</>
        </button>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.about')}</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">{facility.description}</p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.amenities')}</h2>
        <div className="flex flex-wrap gap-2">
          {facility.amenities.map((a) => (
            <span key={a} className="pill">
              <Check className="h-4 w-4" aria-hidden="true" /> {a}
            </span>
          ))}
        </div>
      </section>

      {facility.photos.length > 1 && (
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.photos')}</h2>
          <div className="grid grid-cols-3 gap-2">
            {facility.photos.map((p, i) => (
              <img key={i} src={p} alt="" className="h-28 w-full rounded-xl object-cover" />
            ))}
          </div>
        </section>
      )}

      <section className="card p-5">
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('facility.availableSlots')}</h2>
        <div className="mb-4 flex gap-2 overflow-x-auto">
          {nextDays(7).map((d) => (
            <button
              key={d}
              onClick={() => setDate(d)}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${
                d === date ? 'bg-[var(--color-primary)] text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--color-text-secondary)]'
              }`}
            >
              {new Date(d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </button>
          ))}
        </div>

        {message && <p className="mb-3 text-sm font-medium text-[var(--color-primary)]">{message}</p>}

        {slots === null ? (
          <p className="text-sm text-[var(--color-text-secondary)]">{t('facility.loadingSlots')}</p>
        ) : slots.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">{t('facility.noSlotsForDay')}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {slots.map((s) => (
              <button
                key={s._id}
                disabled={s.status !== 'AVAILABLE' || booking !== null}
                aria-pressed={selected?._id === s._id}
                onClick={() => {
                  setMessage('');
                  setSelected(s);
                }}
                className={`rounded-xl px-2 py-2 text-sm font-medium transition ${
                  selected?._id === s._id
                    ? 'bg-[var(--color-primary)] text-white'
                    : s.status === 'AVAILABLE'
                    ? 'bg-[var(--color-primary-light)]/40 text-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] hover:text-white'
                    : 'cursor-not-allowed bg-black/5 dark:bg-white/10 text-[var(--color-text-secondary)] line-through'
                }`}
              >
                {s.startTime}
              </button>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <BookingSummary
          facility={facility}
          slot={selected}
          date={date}
          busy={booking !== null}
          onConfirm={() => bookSlot(selected._id)}
          onCancel={() => setSelected(null)}
        />
      )}

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.reviews')}</h2>
        <RatingDistribution reviews={reviews} />
        {reviews.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">{t('common.noReviewsYet')}</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="card p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--color-text)]">
                    {r.user ? `${r.user.firstName} ${r.user.lastName}` : t('admin.common.deletedUser')}
                  </span>
                  <RatingStars rating={r.rating} />
                </div>
                {r.comment && <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <button onClick={() => navigate('/app/bookings')} className="btn-primary w-full sm:w-auto">
        {t('facility.viewMyBookings')}
      </button>
    </div>
  );
}
