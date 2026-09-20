import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Building2, CalendarDays, CalendarCheck, Flag, LayoutDashboard, MapPin,
  ScrollText, Settings, Star, Trophy, Users, UsersRound, Zap, LogOut, type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const NAV_ITEMS: Array<{ to: string; key: string; icon: LucideIcon; end?: boolean }> = [
  { to: '/admin', key: 'admin.nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', key: 'admin.nav.analytics', icon: BarChart3 },
  { to: '/admin/users', key: 'admin.nav.users', icon: Users },
  { to: '/admin/clubs', key: 'admin.nav.clubs', icon: Building2 },
  { to: '/admin/facilities', key: 'admin.nav.facilities', icon: MapPin },
  { to: '/admin/activities', key: 'admin.nav.activities', icon: Trophy },
  { to: '/admin/events', key: 'admin.nav.events', icon: CalendarDays },
  { to: '/admin/groups', key: 'admin.nav.groups', icon: UsersRound },
  { to: '/admin/reviews', key: 'admin.nav.reviews', icon: Star },
  { to: '/admin/reservations', key: 'admin.nav.reservations', icon: CalendarCheck },
  { to: '/admin/reports', key: 'admin.nav.reports', icon: Flag },
  { to: '/admin/audit-logs', key: 'admin.nav.auditLogs', icon: ScrollText },
  { to: '/admin/settings', key: 'admin.nav.settings', icon: Settings },
];

export function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-[var(--color-background)] md:flex">
      <aside className="border-b border-[var(--color-border)] bg-[var(--color-surface)] p-4 md:w-56 md:border-b-0 md:border-r md:p-6">
        <button onClick={() => navigate('/app/discover')} className="mb-6 flex items-center gap-2 font-bold text-[var(--color-text)]">
          <Zap className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" /> SportConnect
        </button>
        <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t(item.key)}
            </NavLink>
            );
          })}
        </nav>
        <button onClick={logout} className="btn-secondary mt-6 hidden w-full md:inline-flex">
          <LogOut className="h-4 w-4" aria-hidden="true" /> {t('nav.logout')}
        </button>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
