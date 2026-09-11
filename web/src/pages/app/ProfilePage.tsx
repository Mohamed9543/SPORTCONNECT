import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { gamificationService, uploadService } from '../../services/resourceService';
import type { BadgeItem } from '../../services/resourceService';
import { api } from '../../services/api';

const LINKS = [
  { to: '/app/bookings', label: 'My bookings', icon: '📅' },
  { to: '/app/activities', label: 'My activities', icon: '🏃' },
  { to: '/app/favorites', label: 'Favorites', icon: '❤️' },
  { to: '/app/friends', label: 'Friends', icon: '🤝' },
  { to: '/app/leaderboard', label: 'Leaderboard', icon: '🏆' },
  { to: '/app/groups', label: 'Groups', icon: '👥' },
  { to: '/app/messages', label: 'Messages', icon: '💬' },
  { to: '/app/notifications', label: 'Notifications', icon: '🔔' },
  { to: '/app/settings', label: 'Settings', icon: '⚙️' },
];

function computeProfileCompletion(user: {
  avatar?: string;
  city?: string;
  bio?: string;
  favoriteSports: string[];
  skillLevel: string;
}): number {
  const checks = [Boolean(user.avatar), Boolean(user.city), Boolean(user.bio), user.favoriteSports.length > 0, Boolean(user.skillLevel)];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const { t } = useLanguage();
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    gamificationService.myBadges().then((all) => setBadges(all.filter((b) => b.earned)));
  }, []);

  if (!user) return null;
  const avatar = user.avatar;
  const completion = computeProfileCompletion(user);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file, 'avatar');
      await api.patch('/users/me', { avatar: url });
      updateUser({ avatar: url });
    } finally {
      setUploading(false);
    }
  }

  function copyId() {
    navigator.clipboard.writeText(user!._id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  const orgOrAdmin = user!.role === 'ORGANIZER' || user!.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="card flex items-center gap-4 p-6">
        <div className="relative">
          {avatar ? (
            <img src={avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/10 text-xl font-bold text-[var(--color-text-secondary)] dark:bg-white/10">
              {user.firstName[0]}
            </div>
          )}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-surface)] text-xs shadow"
            aria-label="Change avatar"
            disabled={uploading}
          >
            📷
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-[var(--color-text)]">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)]">{user.favoriteSports.join(' • ') || 'No favorite sports yet'}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="pill">{user.skillLevel}</span>
            <span className="pill">🏅 {user.points ?? 0} pts</span>
          </div>
        </div>
        <button onClick={copyId} className="btn-secondary text-xs">
          {copied ? 'Copied!' : 'Copy my ID'}
        </button>
      </div>

      {completion < 100 && (
        <div className="card p-4">
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium text-[var(--color-text)]">Profile {completion}% complete</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: `${completion}%` }} />
          </div>
        </div>
      )}

      {badges.length > 0 && (
        <div className="card p-5">
          <h2 className="mb-3 font-bold text-[var(--color-text)]">Badges</h2>
          <div className="flex flex-wrap gap-3">
            {badges.map((b) => (
              <div key={b.key} className="flex flex-col items-center gap-1 text-center" title={b.description}>
                <span className="text-3xl">{b.icon}</span>
                <span className="max-w-[70px] text-xs text-[var(--color-text-secondary)]">{b.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card divide-y divide-[var(--color-border)]">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="flex items-center gap-3 px-5 py-4 hover:bg-black/5 dark:hover:bg-white/5">
            <span className="text-lg">{link.icon}</span>
            <span className="font-medium text-[var(--color-text)]">{link.label}</span>
          </Link>
        ))}
        {orgOrAdmin && (
          <Link to="/app/club-owner" className="flex items-center gap-3 px-5 py-4 hover:bg-black/5 dark:hover:bg-white/5">
            <span className="text-lg">🏟️</span>
            <span className="font-medium text-[var(--color-text)]">Club owner dashboard</span>
          </Link>
        )}
      </div>

      <button onClick={logout} className="btn-secondary w-full">
        {t('nav.logout')}
      </button>
    </div>
  );
}
