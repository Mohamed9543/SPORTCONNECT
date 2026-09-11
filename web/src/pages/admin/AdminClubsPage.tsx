import { useEffect, useState } from 'react';
import { clubsService, adminService } from '../../services/resourceService';
import type { Club } from '../../types';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export function AdminClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);

  function load() {
    clubsService.list({ limit: 100 }).then((r) => setClubs(r.data));
  }

  useEffect(load, []);

  async function updateStatus(id: string, status: string) {
    await adminService.moderateClub(id, status);
    load();
  }

  async function toggleVerified(id: string, verified: boolean) {
    await adminService.setClubVerified(id, verified);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Clubs</h1>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Sports</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Change status</th>
              <th className="px-4 py-3">Verified</th>
            </tr>
          </thead>
          <tbody>
            {clubs.map((c) => (
              <tr key={c._id} className="border-b border-[var(--color-border)] last:border-0">
                <td className="px-4 py-3 font-medium text-[var(--color-text)]">{c.name}</td>
                <td className="px-4 py-3 text-[var(--color-text-secondary)]">{c.sports.join(', ')}</td>
                <td className="px-4 py-3">{c.rating.toFixed(1)}</td>
                <td className="px-4 py-3">
                  <span className="pill">{c.status}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    className="input w-auto py-1 text-xs"
                    value={c.status}
                    onChange={(e) => updateStatus(c._id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleVerified(c._id, !c.verified)}
                    className={`pill ${c.verified ? 'bg-[var(--color-primary)] text-white' : ''}`}
                  >
                    {c.verified ? '✓ Verified' : 'Mark verified'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
