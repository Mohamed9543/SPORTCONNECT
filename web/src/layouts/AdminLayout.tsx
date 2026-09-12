import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const NAV_ITEMS = [
  { to: '/admin', key: 'admin.nav.dashboard', end: true },
  { to: '/admin/analytics', key: 'admin.nav.analytics' },
  { to: '/admin/users', key: 'admin.nav.users' },
  { to: '/admin/clubs', key: 'admin.nav.clubs' },
  { to: '/admin/facilities', key: 'admin.nav.facilities' },
  { to: '/admin/activities', key: 'admin.nav.activities' },
  { to: '/admin/events', key: 'admin.nav.events' },
  { to: '/admin/groups', key: 'admin.nav.groups' },
  { to: '/admin/reviews', key: 'admin.nav.reviews' },
  { to: '/admin/reservations', key: 'admin.nav.reservations' },
  { to: '/admin/reports', key: 'admin.nav.reports' },
  { to: '/admin/audit-logs', key: 'admin.nav.auditLogs' },
  { to: '/admin/settings', key: 'admin.nav.settings' },
];

export function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[var(--color-background)] md:flex">
      <aside className="border-b border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:w-56 md:border-b-0 md:border-r md:p-6">
        <button onClick={() => navigate('/app/discover')} className="mb-6 flex items-center gap-2 font-bold text-[var(--color-text)]">
          <span>⚡</span> SportConnect
        </button>
        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="btn-secondary mt-6 hidden w-full md:inline-flex">
          {t('nav.logout')}
        </button>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
