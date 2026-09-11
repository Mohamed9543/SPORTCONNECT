import { useEffect, useState } from 'react';
import { notificationsService } from '../../services/resourceService';
import type { NotificationItem } from '../../types';
import { EmptyState } from '../../components/EmptyState';

const ICONS: Record<string, string> = {
  RESERVATION_CONFIRMED: '✅',
  RESERVATION_CANCELLED: '❌',
  ACTIVITY_SOON: '⏰',
  ACTIVITY_FULL: '👥',
  NEW_MESSAGE: '💬',
  NEW_EVENT: '📣',
  ACTIVITY_REMINDER: '⏰',
  REVIEW_PUBLISHED: '⭐',
};

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[] | null>(null);

  function load() {
    notificationsService.list().then(setNotifications);
  }

  useEffect(load, []);

  async function markAllRead() {
    await notificationsService.markAllRead();
    load();
  }

  async function markRead(id: string) {
    await notificationsService.markRead(id);
    load();
  }

  if (notifications === null) return <div className="text-center text-[var(--color-text-secondary)]">Loading...</div>;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text)]">Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button onClick={markAllRead} className="text-sm font-semibold text-[var(--color-primary)]">
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState title="No notifications yet" />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n._id}
              onClick={() => !n.read && markRead(n._id)}
              className={`flex w-full items-start gap-3 rounded-xl p-4 text-left transition ${
                n.read ? 'bg-[var(--color-surface)]' : 'bg-[var(--color-primary-light)]/20'
              }`}
            >
              <span className="text-xl">{ICONS[n.type] || '🔔'}</span>
              <div>
                <p className="font-semibold text-[var(--color-text)]">{n.title}</p>
                <p className="text-sm text-[var(--color-text-secondary)]">{n.body}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
