import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService, activitiesService, eventsService } from '../../services/resourceService';
import type { Club, Facility, Activity, EventItem } from '../../types';
import { ClubCard } from '../../components/ClubCard';
import { FacilityCard } from '../../components/FacilityCard';
import { ActivityCard } from '../../components/ActivityCard';
import { EventCard } from '../../components/EventCard';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeletonGrid } from '../../components/Skeleton';
import { SPORT_ICONS } from '../../theme/sports';

export function SportDetailPage() {
  const { name = '' } = useParams();
  const sport = decodeURIComponent(name);
  const { t } = useLanguage();
  const { coords } = useLocation();

  const [clubs, setClubs] = useState<Club[] | null>(null);
  const [facilities, setFacilities] = useState<Facility[] | null>(null);
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [events, setEvents] = useState<EventItem[] | null>(null);

  useEffect(() => {
    const geo = { lat: coords.lat, lng: coords.lng, distance: 50, sport };
    setClubs(null);
    setFacilities(null);
    setActivities(null);
    setEvents(null);
    clubsService.list(geo).then((r) => setClubs(r.data));
    facilitiesService.list(geo).then((r) => setFacilities(r.data));
    activitiesService.list(geo).then((r) => setActivities(r.data));
    eventsService.list(geo).then((r) => setEvents(r.data));
  }, [sport, coords]);

  return (
    <div className="space-y-8">
      <h1 className="flex items-center gap-3 text-2xl font-bold text-[var(--color-text)]">
        <span className="text-3xl">{SPORT_ICONS[sport]}</span> {sport}
      </h1>

      <Section title={t('common.clubs')}>
        {clubs === null ? <CardSkeletonGrid count={3} /> : clubs.length === 0 ? (
          <EmptyState title={t('common.noClubsFound')} description={t('common.tryAnotherSport')} />
        ) : (
          <Grid>{clubs.map((c) => <ClubCard key={c._id} club={c} />)}</Grid>
        )}
      </Section>

      <Section title={t('common.facilities')}>
        {facilities === null ? <CardSkeletonGrid count={3} /> : facilities.length === 0 ? (
          <EmptyState title={t('common.noFacilitiesFound')} description={t('common.tryAnotherSport')} />
        ) : (
          <Grid>{facilities.map((f) => <FacilityCard key={f._id} facility={f} />)}</Grid>
        )}
      </Section>

      <Section title={t('nav.activities')}>
        {activities === null ? <CardSkeletonGrid count={3} /> : activities.length === 0 ? (
          <EmptyState title={t('common.noActivitiesFound')} description={t('common.tryAnotherSport')} />
        ) : (
          <Grid>{activities.map((a) => <ActivityCard key={a._id} activity={a} />)}</Grid>
        )}
      </Section>

      <Section title={t('common.events')}>
        {events === null ? <CardSkeletonGrid count={3} /> : events.length === 0 ? (
          <EmptyState title={t('common.noEventsFound')} description={t('common.tryAnotherSport')} />
        ) : (
          <Grid>{events.map((e) => <EventCard key={e._id} event={e} />)}</Grid>
        )}
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{title}</h2>
      {children}
    </section>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
