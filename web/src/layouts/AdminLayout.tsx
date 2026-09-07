import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/clubs', label: 'Clubs' },
  { to: '/admin/facilities', label: 'Facilities' },
  { to: '/admin/activities', label: 'Activities' },
  { to: '/admin/reports', label: 'Reports' },
];

export function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--color-background)] md:flex">
      <aside className="border-b border-[var(--color-border)] bg-white p-4 md:w-56 md:border-b-0 md:border-r md:p-6">
        <button onClick={() => navigate('/app/discover')} className="mb-6 flex items-center gap-2 font-bold">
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
                  isActive ? 'bg-[var(--color-primary)] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="btn-secondary mt-6 hidden w-full md:inline-flex">
          Log out
        </button>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
