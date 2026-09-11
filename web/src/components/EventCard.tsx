import { Link } from 'react-router-dom';
import type { EventItem } from '../types';
import { SPORT_ICONS } from '../theme/sports';

export function EventCard({ event }: { event: EventItem }) {
  return (
    <Link to={`/app/events/${event._id}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative h-32 w-full overflow-hidden bg-black/5 dark:bg-white/10">
        <img
          src={event.image}
          alt={event.title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 pill bg-[var(--color-surface)]/90">
          {SPORT_ICONS[event.sport]} {event.sport}
        </span>
      </div>
      <div className="space-y-1.5 p-4">
        <h3 className="font-semibold text-[var(--color-text)]">{event.title}</h3>
        <p className="text-sm text-[var(--color-text-secondary)]">📅 {event.date}</p>
        <p className="text-xs text-[var(--color-text-secondary)]">
          👥 {event.participants.length}{event.maxParticipants ? ` / ${event.maxParticipants}` : ''} participants
        </p>
      </div>
    </Link>
  );
}
