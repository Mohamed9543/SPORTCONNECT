import { useEffect, useState } from 'react';
import { facilitiesService, adminService } from '../../services/resourceService';
import type { Facility } from '../../types';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);

  function load() {
    facilitiesService.list({ limit: 100 }).then((r) => setFacilities(r.data));
  }

  useEffect(load, []);

  async function updateStatus(id: string, status: string) {
    await adminService.moderateFacility(id, status);
    load();
  }

  async function toggleVerified(id: string, verified: boolean) {
    await adminService.setFacilityVerified(id, verified);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Facilities</h1>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Sport</th>
              <th className="px-4 py-3">Price/h</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Change status</th>
              <th className="px-4 py-3">Verified</th>
            </tr>
          </thead>
          <tbody>
            {facilities.map((f) => (
              <tr key={f._id} className="border-b border-[var(--color-border)] last:border-0">
                <td className="px-4 py-3 font-medium text-[var(--color-text)]">{f.name}</td>
                <td className="px-4 py-3 text-[var(--color-text-secondary)]">{f.sport}</td>
                <td className="px-4 py-3">{f.pricePerHour} DT</td>
                <td className="px-4 py-3">
                  <span className="pill">{f.status}</span>
                </td>
                <td className="px-4 py-3">
                  <select
                    className="input w-auto py-1 text-xs"
                    value={f.status}
                    onChange={(e) => updateStatus(f._id, e.target.value)}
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
                    onClick={() => toggleVerified(f._id, !f.verified)}
                    className={`pill ${f.verified ? 'bg-[var(--color-primary)] text-white' : ''}`}
                  >
                    {f.verified ? '✓ Verified' : 'Mark verified'}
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
