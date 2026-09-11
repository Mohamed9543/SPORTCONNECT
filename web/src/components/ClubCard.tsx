import { Link } from 'react-router-dom';
import type { Club } from '../types';
import { RatingStars } from './RatingStars';
import { DistanceBadge } from './DistanceBadge';
import { VerifiedBadge } from './VerifiedBadge';
import { useLocation } from '../contexts/LocationContext';

export function ClubCard({ club }: { club: Club }) {
  const { coords } = useLocation();
  return (
    <Link to={`/app/clubs/${club._id}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative h-36 w-full overflow-hidden bg-black/5 dark:bg-white/10">
        <img
          src={club.coverImage}
          alt={club.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 pill bg-[var(--color-surface)]/90">{club.sports[0]}</span>
        {club.verified && (
          <span className="absolute right-3 top-3">
            <VerifiedBadge />
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <h3 className="font-semibold text-[var(--color-text)]">{club.name}</h3>
        <div className="flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
          <RatingStars rating={club.rating} />
          <span>{club.reviewCount} reviews</span>
        </div>
        <div className="flex items-center gap-2">
          <DistanceBadge coordinates={club.location?.coordinates} origin={coords} />
          <span className="pill">{club.priceRange}</span>
        </div>
      </div>
    </Link>
  );
}
