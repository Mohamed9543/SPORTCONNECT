import { useEffect, useState } from 'react';
import { useLocation as useRouterLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useLocation } from '../../contexts/LocationContext';
import { activitiesService } from '../../services/resourceService';
import type { Activity } from '../../types';
import { ActivityCard } from '../../components/ActivityCard';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeletonGrid } from '../../components/Skeleton';
import { CreateActivityModal } from '../../components/CreateActivityModal';

export function ActivitiesPage() {
  const { t } = useLanguage();
  const { coords } = useLocation();
  const routerLocation = useRouterLocation();
  const navigate = useNavigate();
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  function load() {
    setActivities(null);
    activitiesService.list({ lat: coords.lat, lng: coords.lng, distance: 50 }).then((r) => setActivities(r.data));
  }

  useEffect(load, [coords]);

  useEffect(() => {
    if (routerLocation.hash === '#create') setShowCreate(true);
  }, [routerLocation.hash]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('nav.activities')}</h1>
          <p className="mt-1 text-[var(--color-text-secondary)]">{t('activities.subtitle')}</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          + {t('activities.new')}
        </button>
      </div>

      {activities === null ? (
        <CardSkeletonGrid />
      ) : activities.length === 0 ? (
        <EmptyState title={t('common.noActivitiesFound')} description={t('activities.tryCreatingFirst')} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((a) => (
            <ActivityCard key={a._id} activity={a} />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateActivityModal
          onClose={() => {
            setShowCreate(false);
            navigate('/app/activities', { replace: true });
          }}
          onCreated={(activity) => {
            setShowCreate(false);
            navigate(`/app/activities/${activity._id}`);
          }}
        />
      )}
    </div>
  );
}
