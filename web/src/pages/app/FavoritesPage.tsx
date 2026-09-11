import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { favoritesService, clubsService, facilitiesService, activitiesService, eventsService } from '../../services/resourceService';
import type { Favorite, Club, Facility, Activity, EventItem } from '../../types';
import { ClubCard } from '../../components/ClubCard';
import { FacilityCard } from '../../components/FacilityCard';
import { ActivityCard } from '../../components/ActivityCard';
import { EventCard } from '../../components/EventCard';
import { EmptyState } from '../../components/EmptyState';

export function FavoritesPage() {
  const { t } = useLanguage();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    favoritesService.list().then(async (favs) => {
      setFavorites(favs);
      const clubIds = favs.filter((f) => f.targetType === 'Club').map((f) => f.targetId);
      const facilityIds = favs.filter((f) => f.targetType === 'Facility').map((f) => f.targetId);
      const activityIds = favs.filter((f) => f.targetType === 'Activity').map((f) => f.targetId);
      const eventIds = favs.filter((f) => f.targetType === 'Event').map((f) => f.targetId);

      const [c, f, a, e] = await Promise.all([
        Promise.all(clubIds.map((id) => clubsService.get(id).catch(() => null))),
        Promise.all(facilityIds.map((id) => facilitiesService.get(id).catch(() => null))),
        Promise.all(activityIds.map((id) => activitiesService.get(id).catch(() => null))),
        Promise.all(eventIds.map((id) => eventsService.get(id).catch(() => null))),
      ]);

      setClubs(c.filter(Boolean) as Club[]);
      setFacilities(f.filter(Boolean) as Facility[]);
      setActivities(a.filter(Boolean) as Activity[]);
      setEvents(e.filter(Boolean) as EventItem[]);
      setLoading(false);
    });
  }, []);

  const isEmpty = !loading && clubs.length + facilities.length + activities.length + events.length === 0;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('favorites.title')}</h1>

      {isEmpty && (
        <EmptyState
          title={t('favorites.emptyTitle')}
          description={t('favorites.emptyDescription')}
        />
      )}

      {clubs.length > 0 && (
        <Section title={t('common.clubs')}>
          {clubs.map((c) => (
            <ClubCard key={c._id} club={c} />
          ))}
        </Section>
      )}
      {facilities.length > 0 && (
        <Section title={t('common.facilities')}>
          {facilities.map((f) => (
            <FacilityCard key={f._id} facility={f} />
          ))}
        </Section>
      )}
      {activities.length > 0 && (
        <Section title={t('nav.activities')}>
          {activities.map((a) => (
            <ActivityCard key={a._id} activity={a} />
          ))}
        </Section>
      )}
      {events.length > 0 && (
        <Section title={t('common.events')}>
          {events.map((e) => (
            <EventCard key={e._id} event={e} />
          ))}
        </Section>
      )}

      {favorites.length === 0 && !loading && (
        <div className="hidden">
          <Link to="/app/search">Explore</Link>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}
