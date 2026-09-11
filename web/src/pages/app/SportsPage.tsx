import { Link } from 'react-router-dom';
import { SPORT_ICONS } from '../../theme/sports';

export function SportsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Sports</h1>
      <p className="mt-1 text-[var(--color-text-secondary)]">What do you want to play?</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Object.entries(SPORT_ICONS).map(([name, icon]) => (
          <Link
            key={name}
            to={`/app/sports/${encodeURIComponent(name)}`}
            className="card flex items-center gap-3 p-4 transition hover:shadow-md"
          >
            <span className="text-3xl">{icon}</span>
            <span className="font-semibold text-[var(--color-text)]">{name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
