import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { Activity } from '../../types';

export function AdminActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);

  function load() {
    adminService.activities({}).then((r) => setActivities(r.data));
  }

  useEffect(load, []);

  async function removeActivity(id: string) {
    if (!confirm('Remove this activity?')) return;
    await adminService.deleteActivity(id);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Activities</h1>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Organizer</th>
              <th className="px-4 py-3">Participants</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((a) => {
              const organizer = typeof a.organizer === 'string' ? null : a.organizer;
              return (
                <tr key={a._id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-4 py-3 font-medium text-[var(--color-text)]">{a.title}</td>
                  <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                    {organizer ? `${organizer.firstName} ${organizer.lastName}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {a.participants.length} / {a.maxParticipants}
                  </td>
                  <td className="px-4 py-3">{a.date}</td>
                  <td className="px-4 py-3">
                    <span className="pill">{a.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => removeActivity(a._id)} className="text-xs font-semibold text-red-600">
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
