import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const LINKS = [
  { to: '/app/bookings', label: 'My bookings', icon: '📅' },
  { to: '/app/activities', label: 'My activities', icon: '🏃' },
  { to: '/app/favorites', label: 'Favorites', icon: '❤️' },
  { to: '/app/groups', label: 'Groups', icon: '👥' },
  { to: '/app/messages', label: 'Messages', icon: '💬' },
  { to: '/app/notifications', label: 'Notifications', icon: '🔔' },
];

export function ProfilePage() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="card flex items-center gap-4 p-6">
        {user.avatar ? (
          <img src={user.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-500">
            {user.firstName[0]}
          </div>
        )}
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">{user.favoriteSports.join(' • ') || 'No favorite sports yet'}</p>
          <span className="pill mt-1">{user.skillLevel}</span>
        </div>
      </div>

      <div className="card divide-y divide-[var(--color-border)]">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50">
            <span className="text-lg">{link.icon}</span>
            <span className="font-medium text-slate-700">{link.label}</span>
          </Link>
        ))}
      </div>

      <button onClick={logout} className="btn-secondary w-full">
        Log out
      </button>
    </div>
  );
}
