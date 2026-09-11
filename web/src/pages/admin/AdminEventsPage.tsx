import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { EventItem } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useToast } from '../../contexts/ToastContext';
import { EmptyState } from '../../components/EmptyState';

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [target, setTarget] = useState<EventItem | null>(null);
  const { toast } = useToast();

  function load() {
    adminService.events({}).then((r) => setEvents(r.data));
  }

  useEffect(load, []);

  async function confirmDelete() {
    if (!target) return;
    await adminService.deleteEvent(target._id);
    toast('Event removed');
    setTarget(null);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Events</h1>

      {events.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No events yet" />
        </div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Sport</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Participants</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">{e.title}</td>
                  <td className="px-4 py-3">
                    <span className="pill">{e.sport}</span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {e.date} · {e.startTime}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {e.participants.length}
                    {e.maxParticipants ? ` / ${e.maxParticipants}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setTarget(e)} className="text-xs font-semibold text-[var(--color-error)]">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete this event?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
