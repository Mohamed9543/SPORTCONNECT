import { Link } from 'react-router-dom';
import type { Activity } from '../types';
import { DistanceBadge } from './DistanceBadge';
import { useLocation } from '../contexts/LocationContext';
import { SPORT_ICONS } from '../theme/sports';

export function ActivityCard({ activity }: { activity: Activity }) {
  const { coords } = useLocation();
  const organizerName =
    typeof activity.organizer === 'string' ? 'Organizer' : `${activity.organizer.firstName}`;

  return (
    <Link to={`/app/activities/${activity._id}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative h-32 w-full overflow-hidden bg-black/5 dark:bg-white/10">
        <img
          src={activity.image}
          alt={activity.title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        {activity.status === 'FULL' && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">
            FULL
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
          <span>{SPORT_ICONS[activity.sport]}</span>
          <span>{activity.skillLevel}</span>
        </div>
        <h3 className="font-semibold text-[var(--color-text)]">{activity.title}</h3>
        <p className="text-sm text-[var(--color-text-secondary)]">
          👥 {activity.participants.length} / {activity.maxParticipants} players
        </p>
        <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
          <span>
            📅 {activity.date} · 🕐 {activity.startTime}
          </span>
          <DistanceBadge coordinates={activity.location?.coordinates} origin={coords} />
        </div>
        <p className="text-xs text-[var(--color-text-secondary)]">by {organizerName}</p>
      </div>
    </Link>
  );
}
