import { Link } from 'react-router-dom';
import type { Facility } from '../types';
import { RatingStars } from './RatingStars';
import { DistanceBadge } from './DistanceBadge';
import { VerifiedBadge } from './VerifiedBadge';
import { useLocation } from '../contexts/LocationContext';
import { SPORT_ICONS } from '../theme/sports';

export function FacilityCard({ facility }: { facility: Facility }) {
  const { coords } = useLocation();
  return (
    <Link to={`/app/facilities/${facility._id}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative h-36 w-full overflow-hidden bg-black/5 dark:bg-white/10">
        <img
          src={facility.photos[0]}
          alt={facility.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 pill bg-[var(--color-surface)]/90">
          {SPORT_ICONS[facility.sport]} {facility.sport}
        </span>
        {facility.verified && (
          <span className="absolute right-3 top-3">
            <VerifiedBadge />
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <h3 className="font-semibold text-[var(--color-text)]">{facility.name}</h3>
        <div className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
          <RatingStars rating={facility.rating} />
          <span>{facility.pricePerHour} DT/h</span>
        </div>
        <DistanceBadge coordinates={facility.location?.coordinates} origin={coords} />
      </div>
    </Link>
  );
}
