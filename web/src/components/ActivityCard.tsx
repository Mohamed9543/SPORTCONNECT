import { Link } from 'react-router-dom';
import type { Activity } from '../types';
import { DistanceBadge } from './DistanceBadge';
import { useLocation } from '../contexts/LocationContext';
import { SPORT_ICONS } from '../theme/sports';
import { CalendarDays, Clock, Users } from 'lucide-react';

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
          <Users className="mr-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />{activity.participants.length} / {activity.maxParticipants} players
        </p>
        <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
          <span>
            <CalendarDays className="mr-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />{activity.date} · <Clock className="mx-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />{activity.startTime}
          </span>
          <DistanceBadge coordinates={activity.location?.coordinates} origin={coords} />
        </div>
        <p className="text-xs text-[var(--color-text-secondary)]">by {organizerName}</p>
      </div>
    </Link>
  );
}
