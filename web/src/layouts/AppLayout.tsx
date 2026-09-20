import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  Compass,
  Home,
  LogOut,
  Map as MapIcon,
  MessageCircle,
  Settings,
  ShieldCheck,
  Store,
  User,
  Zap,
  Activity as ActivityIcon,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { OfflineBanner } from '../components/OfflineBanner';
import { messagesService, notificationsService } from '../services/resourceService';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

function formatBadge(n: number) {
  return n > 9 ? '9+' : String(n);
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  const [unreadMessages, setUnreadMessages] = useState(0);

  const refreshUnread = useCallback(async () => {
    try {
      const items = await notificationsService.list();
      setUnread(items.filter((n) => n.read === false).length);
    } catch {
      // badge is best-effort
    }
    try {
      setUnreadMessages(await messagesService.unreadCount());
    } catch {
      // badge is best-effort
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const onChanged = () => void refreshUnread();
    window.addEventListener('messages:unread-changed', onChanged);
    return () => window.removeEventListener('messages:unread-changed', onChanged);
  }, [user, refreshUnread]);

  // On mount and whenever the route changes.
  useEffect(() => {
    if (user) void refreshUnread();
  }, [user, location.pathname, refreshUnread]);

  // When the window regains focus (no timer polling).
  useEffect(() => {
    if (!user) return;
    const onFocus = () => void refreshUnread();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [user, refreshUnread]);

  const NAV_ITEMS: NavItem[] = [
    { to: '/app/discover', label: t('nav.home'), icon: Home },
    { to: '/app/search', label: t('nav.discover'), icon: Compass },
    { to: '/app/map', label: t('nav.map'), icon: MapIcon },
    { to: '/app/activities', label: t('nav.activities'), icon: ActivityIcon },
    { to: '/app/bookings', label: t('nav.bookings'), icon: CalendarCheck },
    { to: '/app/messages', label: t('nav.messages'), icon: MessageCircle, badge: unreadMessages },
    { to: '/app/notifications', label: t('nav.notifications'), icon: Bell, badge: unread },
    { to: '/app/profile', label: t('nav.profile'), icon: User },
  ];

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'MODERATOR';
  const isOrganizer = user?.role === 'ORGANIZER';

  const renderBadge = (n?: number, className = '') =>
    n && n > 0 ? (
      <span
        className={`inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-[var(--color-error)] px-1 text-[10px] font-bold leading-4 text-white ${className}`}
      >
        {formatBadge(n)}
      </span>
    ) : null;

  const desktopLink = (isActive: boolean) =>
    `relative flex items-center whitespace-nowrap gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-[var(--color-primary)] text-white'
        : 'text-[var(--color-text-secondary)] hover:bg-black/5 dark:hover:bg-white/5'
    }`;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--color-background)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-surface)] focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Skip to content
      </a>
      <OfflineBanner />
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3">
          <button
            onClick={() => navigate('/app/discover')}
            className="flex shrink-0 items-center gap-2 text-lg font-bold text-[var(--color-text)]"
          >
            <Zap className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" /> SportConnect
          </button>
          <nav className="hidden min-w-0 items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  aria-label={item.label}
                  className={({ isActive }) => desktopLink(isActive)}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  <span className="hidden 2xl:inline">{item.label}</span>
                  {renderBadge(item.badge, 'absolute -right-1 -top-1')}
                </NavLink>
              );
            })}
            {isAdmin && (
              <NavLink
                to="/admin"
                title={t('nav.admin')}
                aria-label={t('nav.admin')}
                className={({ isActive }) => desktopLink(isActive)}
              >
                <ShieldCheck className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="hidden 2xl:inline">{t('nav.admin')}</span>
              </NavLink>
            )}
            {isOrganizer && (
              <NavLink
                to="/app/club-owner"
                title={t('nav.clubOwner')}
                aria-label={t('nav.clubOwner')}
                className={({ isActive }) => desktopLink(isActive)}
              >
                <Store className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="hidden 2xl:inline">{t('nav.clubOwner')}</span>
              </NavLink>
            )}
          </nav>
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <NavLink
              to="/app/settings"
              className="btn-secondary"
              aria-label={t('settings.title')}
              title={t('settings.title')}
            >
              <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
            </NavLink>
            <button onClick={logout} className="btn-secondary" title={t('nav.logout')} aria-label={t('nav.logout')}>
              <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="hidden 2xl:inline">{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--color-border)] bg-[var(--color-surface)] md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              aria-label={item.label}
              className={({ isActive }) =>
                `relative flex min-w-0 flex-1 flex-col items-center justify-center py-3 ${
                  isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
                  {renderBadge(item.badge, 'absolute right-1/4 top-1.5')}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
