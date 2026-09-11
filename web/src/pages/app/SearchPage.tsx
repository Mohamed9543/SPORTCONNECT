import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
import { SPORTS } from '../../theme/sports';

const RECENT_KEY = 'sportconnect_recent_searches';
const DISTANCES = [1, 5, 10, 25, 50];
type Tab = 'clubs' | 'facilities' | 'activities' | 'events';

function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

function pushRecentSearch(term: string) {
  const recent = [term, ...getRecentSearches().filter((t) => t !== term)].slice(0, 6);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
}

export function SearchPage() {
  const { t } = useLanguage();
  const { coords } = useLocation();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [sport, setSport] = useState(params.get('sport') || '');
  const [distance, setDistance] = useState(25);
  const [tab, setTab] = useState<Tab>('clubs');
  const [recent, setRecent] = useState<string[]>(getRecentSearches());

  const [clubs, setClubs] = useState<Club[] | null>(null);
  const [facilities, setFacilities] = useState<Facility[] | null>(null);
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [events, setEvents] = useState<EventItem[] | null>(null);

  useEffect(() => {
    const search = query.trim();
    const geoParams = { lat: coords.lat, lng: coords.lng, distance, sport: sport || undefined, search: search || undefined };

    setClubs(null);
    setFacilities(null);
    setActivities(null);
    setEvents(null);

    const handle = setTimeout(() => {
      clubsService.list(geoParams).then((r) => setClubs(r.data));
      facilitiesService.list(geoParams).then((r) => setFacilities(r.data));
      activitiesService.list(geoParams).then((r) => setActivities(r.data));
      eventsService.list(geoParams).then((r) => setEvents(r.data));
    }, 350);

    return () => clearTimeout(handle);
  }, [query, sport, distance, coords]);

  function handleSubmitSearch(term: string) {
    setQuery(term);
    setParams({ q: term });
    if (term.trim()) {
      pushRecentSearch(term.trim());
      setRecent(getRecentSearches());
    }
  }

  const tabs: Array<{ key: Tab; label: string; data: unknown[] | null }> = [
    { key: 'clubs', label: t('common.clubs'), data: clubs },
    { key: 'facilities', label: t('common.facilities'), data: facilities },
    { key: 'activities', label: t('nav.activities'), data: activities },
    { key: 'events', label: t('common.events'), data: events },
  ];

  return (
    <div className="space-y-6">
      <div>
        <input
          className="input"
          placeholder={t('search.placeholder')}
          value={query}
          onChange={(e) => handleSubmitSearch(e.target.value)}
        />
        {!query && recent.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs text-[var(--color-text-secondary)]">{t('search.recent')}</span>
            {recent.map((r) => (
              <button key={r} onClick={() => handleSubmitSearch(r)} className="pill">
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <select className="input w-auto" value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="">{t('search.allSports')}</option>
          {SPORTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select className="input w-auto" value={distance} onChange={(e) => setDistance(Number(e.target.value))}>
          {DISTANCES.map((d) => (
            <option key={d} value={d}>
              {t('search.within')} {d} km
            </option>
          ))}
        </select>
        {(sport || query) && (
          <button
            className="btn-secondary"
            onClick={() => {
              setSport('');
              handleSubmitSearch('');
            }}
          >
            {t('search.clearFilters')}
          </button>
        )}
      </div>

      <div className="flex gap-2 border-b border-[var(--color-border)]">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-semibold ${
              tab === t.key
                ? 'border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'clubs' && (clubs === null ? <CardSkeletonGrid /> : clubs.length === 0 ? (
        <EmptyState title={t('common.noClubsFound')} description={t('common.tryAnotherSport')} action={{ label: t('search.clearFilters'), onClick: () => { setSport(''); handleSubmitSearch(''); } }} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((c) => <ClubCard key={c._id} club={c} />)}
        </div>
      ))}

      {tab === 'facilities' && (facilities === null ? <CardSkeletonGrid /> : facilities.length === 0 ? (
        <EmptyState title={t('common.noFacilitiesFound')} description={t('common.tryAnotherSport')} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f) => <FacilityCard key={f._id} facility={f} />)}
        </div>
      ))}

      {tab === 'activities' && (activities === null ? <CardSkeletonGrid /> : activities.length === 0 ? (
        <EmptyState title={t('common.noActivitiesFound')} description={t('common.tryAnotherSport')} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((a) => <ActivityCard key={a._id} activity={a} />)}
        </div>
      ))}

      {tab === 'events' && (events === null ? <CardSkeletonGrid /> : events.length === 0 ? (
        <EmptyState title={t('common.noEventsFound')} description={t('common.tryAnotherSport')} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => <EventCard key={e._id} event={e} />)}
        </div>
      ))}
    </div>
  );
}
