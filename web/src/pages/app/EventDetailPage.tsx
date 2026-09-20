import { Calendar, Clock, Heart, MapPin, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { eventsService, favoritesService } from '../../services/resourceService';
import type { EventItem, Favorite } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { ErrorState } from '../../components/ErrorState';
import { ShareButton } from '../../components/ShareButton';
import { SPORT_ICONS } from '../../theme/sports';

export function EventDetailPage() {
  const { id = '' } = useParams();
  const { t } = useLanguage();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [error, setError] = useState(false);

  function load() {
    setError(false);
    eventsService.get(id).then(setEvent).catch(() => setError(true));
    favoritesService.list().then(setFavorites);
  }

  useEffect(load, [id]);

  if (error) return <ErrorState onRetry={load} />;
  if (!event) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  const favorite = favorites.find((f) => f.targetType === 'Event' && f.targetId === id);

  async function toggleFavorite() {
    if (favorite) await favoritesService.remove(favorite._id);
    else await favoritesService.add('Event', id);
    favoritesService.list().then(setFavorites);
  }

  return (
    <div className="space-y-6">
      <Link to="/app/search" className="text-sm text-[var(--color-text-secondary)]">
        ← {t('common.back')}
      </Link>

      <div className="overflow-hidden rounded-2xl">
        <img src={event.image} alt={event.title} className="h-56 w-full object-cover sm:h-72" />
      </div>

      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {SPORT_ICONS[event.sport]} {event.sport}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)]">{event.title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
            <Calendar className="h-4 w-4" aria-hidden="true" /> {event.date} · <Clock className="h-4 w-4" aria-hidden="true" /> {event.startTime}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"><MapPin className="h-4 w-4" aria-hidden="true" /> {event.address}</p>
          <div className="mt-2">
            <ShareButton title={event.title} text={`Join ${event.title} on SportConnect`} />
          </div>
        </div>
        <button onClick={toggleFavorite} className="btn-secondary" aria-pressed={Boolean(favorite)} aria-label={favorite ? t('common.saved') : t('common.save')}>
          <Heart className={`h-5 w-5 ${favorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <p className="flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
        <Users className="h-4 w-4" aria-hidden="true" /> {event.participants.length}
        {event.maxParticipants ? ` / ${event.maxParticipants}` : ''} {t('event.participants')}
      </p>

      <section>
        <h2 className="mb-2 text-lg font-bold text-[var(--color-text)]">{t('common.about')}</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">{event.description}</p>
      </section>
    </div>
  );
}
