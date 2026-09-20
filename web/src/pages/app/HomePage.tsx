import { Hand, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useLocation } from '../../contexts/LocationContext';
import { clubsService, facilitiesService, activitiesService, recommendationsService } from '../../services/resourceService';
import type { Club, Facility, Activity } from '../../types';
import { ClubCard } from '../../components/ClubCard';
import { FacilityCard } from '../../components/FacilityCard';
import { ActivityCard } from '../../components/ActivityCard';
import { CardSkeletonGrid } from '../../components/Skeleton';
import { SPORT_ICONS } from '../../theme/sports';
import { getCached, setCached } from '../../utils/offlineCache';

export function HomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { coords } = useLocation();
  const [clubs, setClubs] = useState<Club[] | null>(null);
  const [facilities, setFacilities] = useState<Facility[] | null>(null);
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [recommendations, setRecommendations] = useState<Array<{ activity: Activity; matchPercent: number }> | null>(
    null,
  );

  useEffect(() => {
    setClubs(getCached<Club[]>('home_clubs'));
    setFacilities(getCached<Facility[]>('home_facilities'));
    setActivities(getCached<Activity[]>('home_activities'));

    clubsService
      .list({ lat: coords.lat, lng: coords.lng, distance: 25, limit: 4 })
      .then((r) => {
        setClubs(r.data);
        setCached('home_clubs', r.data);
      })
      .catch(() => undefined);
    facilitiesService
      .list({ lat: coords.lat, lng: coords.lng, distance: 25, limit: 4 })
      .then((r) => {
        setFacilities(r.data);
        setCached('home_facilities', r.data);
      })
      .catch(() => undefined);
    activitiesService
      .list({ lat: coords.lat, lng: coords.lng, distance: 25, limit: 4 })
      .then((r) => {
        setActivities(r.data);
        setCached('home_activities', r.data);
      })
      .catch(() => undefined);
    recommendationsService.list({ lat: coords.lat, lng: coords.lng }).then(setRecommendations).catch(() => undefined);
  }, [coords]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.greetingMorning') : hour < 18 ? t('home.greetingAfternoon') : t('home.greetingEvening');

  return (
    <div className="space-y-8">
      <section>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--color-text)]">
          {greeting}, {user?.firstName} <Hand className="h-6 w-6 text-amber-500" aria-hidden="true" />
        </h1>
        <p className="mt-1 text-[var(--color-text-secondary)]">{t('home.readyToPlay')}</p>
        <Link
          to="/app/search"
          className="input mt-4 flex max-w-xl items-center gap-2 text-[var(--color-text-secondary)]"
        >
          <Search className="h-4 w-4" aria-hidden="true" /> {t('home.searchPlaceholder')}
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('landing.popularSports')}</h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {Object.entries(SPORT_ICONS).map(([name, icon]) => (
            <Link
              key={name}
              to={`/app/sports/${encodeURIComponent(name)}`}
              className="card flex min-w-[90px] flex-col items-center gap-1 px-3 py-4 text-center transition hover:shadow-md"
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-medium text-[var(--color-text)]">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {recommendations && recommendations.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('home.recommendedForYou')}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.slice(0, 3).map((r) => (
              <div key={r.activity._id} className="relative">
                <ActivityCard activity={r.activity} />
                <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2 py-1 text-xs font-semibold text-white">
                  {r.matchPercent}% {t('home.match')}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-text)]">{t('home.nearYou')}</h2>
          <Link to="/app/map" className="text-sm font-semibold text-[var(--color-primary)]">
            {t('home.viewMap')}
          </Link>
        </div>
        {clubs === null ? <CardSkeletonGrid count={4} /> : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clubs.map((c) => (
              <ClubCard key={c._id} club={c} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-text)]">{t('home.nearbyFacilities')}</h2>
        </div>
        {facilities === null ? <CardSkeletonGrid count={4} /> : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facilities.map((f) => (
              <FacilityCard key={f._id} facility={f} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-text)]">{t('home.upcomingActivities')}</h2>
          <Link to="/app/activities" className="text-sm font-semibold text-[var(--color-primary)]">
            {t('common.seeAll')}
          </Link>
        </div>
        {activities === null ? <CardSkeletonGrid count={4} /> : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {activities.map((a) => (
              <ActivityCard key={a._id} activity={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
