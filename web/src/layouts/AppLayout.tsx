import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { OfflineBanner } from '../components/OfflineBanner';

export function AppLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const NAV_ITEMS = [
    { to: '/app/discover', label: t('nav.home'), icon: '🏠' },
    { to: '/app/search', label: t('nav.discover'), icon: '🔎' },
    { to: '/app/map', label: t('nav.map'), icon: '🗺️' },
    { to: '/app/activities', label: t('nav.activities'), icon: '🏃' },
    { to: '/app/profile', label: t('nav.profile'), icon: '👤' },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-surface)] focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Skip to content
      </a>
      <OfflineBanner />
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button
            onClick={() => navigate('/app/discover')}
            className="flex items-center gap-2 font-bold text-lg text-[var(--color-text)]"
          >
            <span>⚡</span> SportConnect
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`
                }
              >
                {item.icon} {item.label}
              </NavLink>
            ))}
            {(user?.role === 'ADMIN' || user?.role === 'MODERATOR') && (
              <NavLink
                to="/admin"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5"
              >
                🛠️ {t('nav.admin')}
              </NavLink>
            )}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <NavLink to="/app/settings" className="btn-secondary" aria-label="Settings">
              ⚙️
            </NavLink>
            <button onClick={logout} className="btn-secondary">
              {t('nav.logout')}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--color-border)] bg-[var(--color-surface)] md:hidden">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
                isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
