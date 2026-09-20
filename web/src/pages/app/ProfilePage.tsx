import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity as ActivityIcon, Award, Bell, Building2, Calendar, Camera, Gauge, Handshake, Heart, Link2, Lock,
  LogOut, MapPin, MessageCircle, Pencil, Settings, Trophy, Users, Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useToast } from '../../contexts/ToastContext';
import {
  gamificationService,
  friendsService,
  reservationsService,
  activitiesService,
  groupsService,
  uploadService,
} from '../../services/resourceService';
import type { BadgeItem, LeaderboardEntry } from '../../services/resourceService';
import type { Activity } from '../../types';
import { api, getApiErrorMessage } from '../../services/api';
import { SPORT_ICONS } from '../../theme/sports';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EditProfileModal } from '../../components/EditProfileModal';

const ROLE_KEYS: Record<string, string> = {
  USER: 'profile.roleUser',
  ORGANIZER: 'profile.roleOrganizer',
  MODERATOR: 'profile.roleOrganizer',
  ADMIN: 'profile.roleAdmin',
};

function computeProfileCompletion(user: {
  avatar?: string;
  city?: string;
  bio?: string;
  favoriteSports: string[];
  skillLevel: string;
}): { percent: number; missing: Array<{ key: string; onClick?: () => void }> } {
  const checks: Array<{ done: boolean; key: string }> = [
    { done: Boolean(user.avatar), key: 'profile.completionAddPhoto' },
    { done: Boolean(user.city), key: 'profile.completionAddCity' },
    { done: Boolean(user.bio), key: 'profile.completionAddBio' },
    { done: user.favoriteSports.length > 0, key: 'profile.completionAddSports' },
    { done: Boolean(user.skillLevel), key: 'profile.completionAddLevel' },
  ];
  const percent = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);
  return { percent, missing: checks.filter((c) => !c.done) };
}

interface Stats {
  activities: number;
  bookings: number;
  friends: number;
  groups: number;
  badgesEarned: number;
}

export function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [badges, setBadges] = useState<BadgeItem[] | null>(null);
  const [myActivities, setMyActivities] = useState<Activity[] | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function load() {
    if (!user) return;
    setLoadError(false);
    Promise.allSettled([
      gamificationService.myBadges(),
      gamificationService.leaderboard(),
      friendsService.list(),
      reservationsService.list(),
      activitiesService.mine(),
      groupsService.mine(),
    ]).then(([badgesRes, leaderboardRes, friendsRes, reservationsRes, activitiesRes, groupsRes]) => {
      const allSettled = [badgesRes, leaderboardRes, friendsRes, reservationsRes, activitiesRes, groupsRes];
      if (allSettled.every((r) => r.status === 'rejected')) {
        setLoadError(true);
        return;
      }

      const badgeList = badgesRes.status === 'fulfilled' ? badgesRes.value : [];
      const leaderboard: LeaderboardEntry[] = leaderboardRes.status === 'fulfilled' ? leaderboardRes.value : [];
      const activities = activitiesRes.status === 'fulfilled' ? activitiesRes.value : [];

      setBadges(badgeList);
      setMyActivities(activities);
      const myRank = leaderboard.findIndex((entry) => entry._id === user._id);
      setRank(myRank >= 0 ? myRank + 1 : null);
      setStats({
        activities: activities.length,
        bookings: reservationsRes.status === 'fulfilled' ? reservationsRes.value.length : 0,
        friends: friendsRes.status === 'fulfilled' ? friendsRes.value.length : 0,
        groups: groupsRes.status === 'fulfilled' ? groupsRes.value.length : 0,
        badgesEarned: badgeList.filter((b) => b.earned).length,
      });
    });
  }

  useEffect(load, [user?._id]);

  if (!user) return null;

  const completion = computeProfileCompletion(user);
  const roleKey = ROLE_KEYS[user.role] || 'profile.roleUser';
  const isOrganizer = user.role === 'ORGANIZER';
  const isAdmin = user.role === 'ADMIN';

  const activitiesThisMonth = (myActivities || []).filter((a) => {
    const now = new Date();
    const d = new Date(a.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file, 'avatar');
      await api.patch('/users/me', { avatar: url });
      updateUser({ avatar: url });
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  }

  function copyId() {
    navigator.clipboard.writeText(user!._id).then(() => {
      setCopied(true);
      toast(t('profile.idCopied'));
      setTimeout(() => setCopied(false), 1500);
    });
  }

  async function shareProfile() {
    const text = `${user!.firstName} ${user!.lastName} — SportConnect`;
    if (navigator.share) {
      try {
        await navigator.share({ title: text, text });
      } catch {
        // user cancelled the native share sheet
      }
    } else {
      copyId();
    }
  }

  function handleConfirmLogout() {
    setLogoutConfirmOpen(false);
    logout();
    navigate('/');
  }

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="relative shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-black/10 text-2xl font-bold text-[var(--color-text-secondary)] dark:bg-white/10">
                {user.firstName[0]}
              </div>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-surface)] text-sm shadow"
              aria-label={t('profile.changeAvatar')}
              disabled={uploading}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-[10px] text-white">
                {t('profile.uploadingPhoto')}
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="text-xl font-bold text-[var(--color-text)]">
                {user.firstName} {user.lastName}
              </h1>
              <span className="pill">{t(roleKey)}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {user.favoriteSports.length > 0 ? user.favoriteSports.join(' • ') : t('profile.noSportsYet')}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-[var(--color-border)] pt-4 sm:justify-start">
          <span className="pill inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5" aria-hidden="true" /> {t('profile.level')}: {t(`onboarding.${user.skillLevel.toLowerCase()}`)}</span>
          <span className="pill inline-flex items-center gap-1"><Award className="h-3.5 w-3.5" aria-hidden="true" /> {user.points ?? 0} {t('profile.statPoints').toLowerCase()}</span>
          {user.city && <span className="pill inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {user.city}</span>}
          {user.createdAt && (
            <span className="pill">
              {t('profile.memberSince')} {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 border-t border-[var(--color-border)] pt-4 sm:justify-start">
          <span className="font-mono text-xs text-[var(--color-text-secondary)]">
            {t('profile.playerId')}: {user._id.slice(-8).toUpperCase()}
          </span>
          <button onClick={copyId} className="btn-secondary text-xs">
            {copied ? `✓ ${t('profile.idCopied')}` : t('profile.copyId')}
          </button>
          <button onClick={shareProfile} className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-secondary)] underline">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('profile.shareProfile')}
          </button>
        </div>
      </div>

      {/* Profile completion */}
      {completion.percent < 100 && (
        <div className="card p-4">
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium text-[var(--color-text)]">{t('profile.completion', { pct: completion.percent })}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <div className="h-full rounded-full bg-[var(--color-primary)] transition-all" style={{ width: `${completion.percent}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--color-text-secondary)]">{t(completion.missing[0].key)}</p>
            <button onClick={() => setEditOpen(true)} className="btn-secondary whitespace-nowrap text-xs">
              {t('profile.completeProfile')}
            </button>
          </div>
        </div>
      )}

      {/* Smart insight — only shown when it reflects real, non-trivial data */}
      {activitiesThisMonth > 0 && (
        <div className="card border border-[var(--color-primary)]/30 bg-[var(--color-primary)]/5 p-4">
          <p className="text-sm font-medium text-[var(--color-text)]">
            {t('profile.insightActivitiesThisMonth', { count: activitiesThisMonth })}
          </p>
        </div>
      )}

      {/* Sports */}
      <div className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-[var(--color-text)]">{t('profile.mySports')}</h2>
          <button onClick={() => setEditOpen(true)} className="text-xs font-semibold text-[var(--color-primary)]">
            {t('profile.editSports')}
          </button>
        </div>
        {user.favoriteSports.length === 0 ? (
          <EmptyState title={t('profile.noSportsYet')} action={{ label: t('profile.editSports'), onClick: () => setEditOpen(true) }} />
        ) : (
          <div className="flex flex-wrap gap-2">
            {user.favoriteSports.map((s) => (
              <span key={s} className="pill">
                {SPORT_ICONS[s] || '🏅'} {s}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div className="card p-5">
        <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('profile.myStats')}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatTile label={t('profile.statActivities')} value={stats?.activities} icon={ActivityIcon} onClick={() => navigate('/app/activities')} />
          <StatTile label={t('profile.statBookings')} value={stats?.bookings} icon={Calendar} onClick={() => navigate('/app/bookings')} />
          <StatTile label={t('profile.statFriends')} value={stats?.friends} icon={Handshake} onClick={() => navigate('/app/friends')} />
          <StatTile label={t('profile.statGroups')} value={stats?.groups} icon={Users} onClick={() => navigate('/app/groups')} />
          <StatTile label={t('profile.statPoints')} value={user.points ?? 0} icon={Award} onClick={() => navigate('/app/leaderboard')} />
        </div>
      </div>

      {/* Badges */}
      <div className="card p-5">
        <h2 className="mb-3 font-bold text-[var(--color-text)]">{t('profile.myBadges')}</h2>
        {badges === null ? (
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 w-20 animate-pulse rounded-xl bg-black/10 dark:bg-white/10" />
            ))}
          </div>
        ) : badges.length === 0 ? (
          <EmptyState
            title={t('profile.noBadgesYet')}
            description={t('profile.noBadgesYetDesc')}
            action={{ label: t('profile.discoverActivities'), onClick: () => navigate('/app/activities') }}
          />
        ) : (
          <div className="flex flex-wrap gap-3">
            {badges.map((b) => (
              <button
                key={b.key}
                onClick={() => setSelectedBadge(b)}
                className={`flex w-20 flex-col items-center gap-1 rounded-xl p-2 text-center transition hover:bg-black/5 dark:hover:bg-white/5 ${
                  !b.earned && 'opacity-40'
                }`}
              >
                <span className="text-3xl">{b.earned ? b.icon : <Lock className="h-7 w-7" aria-hidden="true" />}</span>
                <span className="line-clamp-2 text-[11px] text-[var(--color-text-secondary)]">{b.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Personal menu */}
      <MenuGroup title={t('profile.groupActivity')}>
        <MenuItem icon={Calendar} title={t('profile.menuBookings')} desc={t('profile.menuBookingsDesc')} onClick={() => navigate('/app/bookings')} />
        <MenuItem
          icon={ActivityIcon}
          title={t('profile.menuActivities')}
          desc={t('profile.menuActivitiesDesc')}
          counter={stats?.activities}
          onClick={() => navigate('/app/activities')}
        />
        <MenuItem icon={Heart} title={t('profile.menuFavorites')} desc={t('profile.menuFavoritesDesc')} onClick={() => navigate('/app/favorites')} />
      </MenuGroup>

      <MenuGroup title={t('profile.groupSocial')}>
        <MenuItem
          icon={Handshake}
          title={t('profile.menuFriends')}
          desc={t('profile.menuFriendsDesc')}
          counter={stats?.friends}
          onClick={() => navigate('/app/friends')}
        />
        <MenuItem
          icon={Users}
          title={t('profile.menuGroups')}
          desc={t('profile.menuGroupsDesc')}
          counter={stats?.groups}
          onClick={() => navigate('/app/groups')}
        />
        <MenuItem icon={MessageCircle} title={t('profile.menuMessages')} desc={t('profile.menuMessagesDesc')} onClick={() => navigate('/app/messages')} />
        <MenuItem
          icon={Bell}
          title={t('profile.menuNotifications')}
          desc={t('profile.menuNotificationsDesc')}
          onClick={() => navigate('/app/notifications')}
        />
      </MenuGroup>

      <MenuGroup title={t('profile.groupProgress')}>
        <MenuItem
          icon={Trophy}
          title={t('profile.menuLeaderboard')}
          desc={rank ? t('profile.rankValue', { rank }) : t('profile.menuLeaderboardDesc')}
          onClick={() => navigate('/app/leaderboard')}
        />
      </MenuGroup>

      <MenuGroup title={t('profile.groupAccount')}>
        <MenuItem icon={Pencil} title={t('profile.menuEditProfile')} desc={t('profile.menuEditProfileDesc')} onClick={() => setEditOpen(true)} />
        <MenuItem icon={Settings} title={t('profile.menuSettings')} desc={t('profile.menuSettingsDesc')} onClick={() => navigate('/app/settings')} />
      </MenuGroup>

      {(isOrganizer || isAdmin) && (
        <MenuGroup title={t('profile.groupProfessional')}>
          {isOrganizer && (
            <MenuItem
              icon={Building2}
              title={t('profile.menuClubOwner')}
              desc={t('profile.menuClubOwnerDesc')}
              onClick={() => navigate('/app/club-owner')}
            />
          )}
          {isAdmin && (
            <MenuItem icon={Wrench} title={t('profile.menuAdmin')} desc={t('profile.menuAdminDesc')} onClick={() => navigate('/admin')} />
          )}
        </MenuGroup>
      )}

      <button onClick={() => setLogoutConfirmOpen(true)} className="btn-secondary inline-flex w-full items-center justify-center gap-2">
        <LogOut className="h-4 w-4" aria-hidden="true" /> {t('nav.logout')}
      </button>

      {editOpen && (
        <EditProfileModal
          user={user}
          onClose={() => setEditOpen(false)}
          onSaved={(patch) => {
            updateUser(patch);
            toast(t('profile.profileUpdated'));
          }}
        />
      )}

      <ConfirmDialog
        open={logoutConfirmOpen}
        title={t('profile.logoutConfirmTitle')}
        description={t('profile.logoutConfirmDesc')}
        confirmLabel={t('nav.logout')}
        danger
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
      />

      {selectedBadge && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/40 p-4" onClick={() => setSelectedBadge(null)}>
          <div className="card w-full max-w-xs p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <span className="text-5xl">{selectedBadge.earned ? selectedBadge.icon : <Lock className="mx-auto h-11 w-11" aria-hidden="true" />}</span>
            <h3 className="mt-3 font-bold text-[var(--color-text)]">{selectedBadge.title}</h3>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{selectedBadge.description}</p>
            {selectedBadge.earned && selectedBadge.awardedAt ? (
              <p className="mt-3 text-xs text-[var(--color-text-secondary)]">
                {t('profile.unlockedOn')} {new Date(selectedBadge.awardedAt).toLocaleDateString()}
              </p>
            ) : (
              <p className="mt-3 text-xs font-medium inline-flex items-center gap-1 text-[var(--color-text-secondary)]"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> {t('profile.locked')}</p>
            )}
            <button onClick={() => setSelectedBadge(null)} className="btn-secondary mt-4 w-full">
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ label, value, icon: Icon, onClick }: { label: string; value?: number; icon: LucideIcon; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-xl border border-[var(--color-border)] p-3 text-center transition hover:border-[var(--color-primary)]">
      <Icon className="mx-auto h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
      <p className="mt-1 text-lg font-bold text-[var(--color-text)]">{value ?? '—'}</p>
      <p className="text-xs text-[var(--color-text-secondary)]">{label}</p>
    </button>
  );
}

function MenuGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 px-1 text-sm font-bold uppercase tracking-wide text-[var(--color-text-secondary)]">{title}</h2>
      <div className="card divide-y divide-[var(--color-border)]">{children}</div>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  title,
  desc,
  counter,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  counter?: number;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-black/5 dark:hover:bg-white/5">
      <Icon className="h-5 w-5 shrink-0 text-[var(--color-text-secondary)]" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-[var(--color-text)]">{title}</p>
        <p className="truncate text-xs text-[var(--color-text-secondary)]">{desc}</p>
      </div>
      {typeof counter === 'number' && counter > 0 && <span className="pill">{counter}</span>}
      <span className="text-[var(--color-text-secondary)]">›</span>
    </button>
  );
}
