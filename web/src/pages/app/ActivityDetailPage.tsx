import { CalendarPlus, Heart, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { activitiesService, favoritesService, reviewsService } from '../../services/resourceService';
import type { Activity, Favorite, Review } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { RatingDistribution } from '../../components/reviews/RatingDistribution';
import { ErrorState } from '../../components/ErrorState';
import { ReportButton } from '../../components/ReportButton';
import { ShareButton } from '../../components/ShareButton';
import { getApiErrorMessage } from '../../services/api';
import { calendarService } from '../../services/resourceService';
import { SPORT_ICONS } from '../../theme/sports';

export function ActivityDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState(false);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  function load() {
    setError(false);
    activitiesService.get(id).then(setActivity).catch(() => setError(true));
    favoritesService.list().then(setFavorites);
    reviewsService.listForTarget(id).then(setReviews);
  }

  useEffect(load, [id]);

  if (error) return <ErrorState onRetry={load} />;
  if (!activity) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const organizer = typeof activity.organizer === 'string' ? null : activity.organizer;
  const isParticipant = activity.participants.includes(user?._id || '');
  const isFull = activity.participants.length >= activity.maxParticipants;
  const favorite = favorites.find((f) => f.targetType === 'Activity' && f.targetId === id);

  async function handleJoin() {
    setBusy(true);
    setActionError('');
    try {
      const updated = await activitiesService.join(id);
      setActivity(updated);
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    setBusy(true);
    setActionError('');
    try {
      const updated = await activitiesService.leave(id);
      setActivity(updated);
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggleFavorite() {
    if (favorite) await favoritesService.remove(favorite._id);
    else await favoritesService.add('Activity', id);
    favoritesService.list().then(setFavorites);
  }

  return (
    <div className="space-y-6">
      <Link to="/app/activities" className="text-sm text-[var(--color-text-secondary)]">
        ← {t('common.back')}
      </Link>

      <div className="overflow-hidden rounded-2xl">
        <img src={activity.image} alt={activity.title} className="h-56 w-full object-cover sm:h-72" />
      </div>

      <div className="flex items-start justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
            {SPORT_ICONS[activity.sport]} {activity.sport} · <Star className="h-4 w-4 text-amber-500" aria-hidden="true" /> {activity.skillLevel}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)]">{activity.title}</h1>
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={() => calendarService.downloadIcs('activity', activity._id)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)]"
            >
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" /> {t('common.addToCalendar')}
            </button>
            <ReportButton targetType="Activity" targetId={activity._id} />
            <ShareButton title={activity.title} text={`Join ${activity.title} on SportConnect`} />
          </div>
        </div>
        <button onClick={toggleFavorite} className="btn-secondary" aria-pressed={Boolean(favorite)} aria-label={favorite ? t('common.saved') : t('common.save')}>
          <Heart className={`h-5 w-5 ${favorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="card grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
        <Info label={t('common.date')} value={activity.date} />
        <Info label={t('common.time')} value={activity.startTime} />
        <Info label={t('common.location')} value={activity.address || t('common.tbd')} />
        <Info label={t('activity.players')} value={`${activity.participants.length} / ${activity.maxParticipants}`} />
      </div>

      {organizer && (
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('activity.organizer')}</h2>
          <div className="flex items-center gap-3">
            {organizer.avatar && <img src={organizer.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />}
            <span className="font-medium text-[var(--color-text)]">
              {organizer.firstName} {organizer.lastName}
            </span>
          </div>
        </section>
      )}

      {activity.description && (
        <section>
          <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.about')}</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">{activity.description}</p>
        </section>
      )}

      {actionError && <p className="text-sm text-[var(--color-error)]">{actionError}</p>}

      {activity.status === 'CANCELLED' ? (
        <p className="text-sm font-medium text-[var(--color-error)]">{t('activity.cancelled')}</p>
      ) : isParticipant ? (
        <button onClick={handleLeave} disabled={busy} className="btn-secondary w-full sm:w-auto">
          {t('activity.leave')}
        </button>
      ) : isFull ? (
        <button disabled className="btn-primary w-full opacity-50 sm:w-auto">
          {t('activity.full')}
        </button>
      ) : (
        <button onClick={handleJoin} disabled={busy} className="btn-primary w-full sm:w-auto">
          {t('activity.join')}
        </button>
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
                <span className="font-semibold text-[var(--color-text)]">
                  {r.user ? `${r.user.firstName} ${r.user.lastName}` : t('admin.common.deletedUser')}
                </span>
                {r.comment && <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[var(--color-text-secondary)]">{label}</p>
      <p className="font-semibold text-[var(--color-text)]">{value}</p>
    </div>
  );
}
