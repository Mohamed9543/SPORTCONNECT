import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { SPORT_ICONS } from '../../theme/sports';

export function SportsPage() {
  const { t } = useLanguage();
  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('sports.title')}</h1>
      <p className="mt-1 text-[var(--color-text-secondary)]">{t('sports.subtitle')}</p>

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
