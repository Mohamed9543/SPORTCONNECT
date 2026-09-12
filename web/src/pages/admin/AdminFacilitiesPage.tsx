import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { Facility, PaginationMeta } from '../../types';
import { Pagination } from '../../components/Pagination';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  function load() {
    adminService.facilities({ search: search || undefined, status: status || undefined, page }).then((r) => {
      setFacilities(r.data);
      setMeta(r.meta);
    });
  }

  useEffect(() => {
    const handle = setTimeout(load, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, page]);

  useEffect(() => setPage(1), [search, status]);

  async function updateStatus(id: string, next: string) {
    await adminService.moderateFacility(id, next);
    load();
  }

  async function toggleVerified(id: string, verified: boolean) {
    await adminService.setFacilityVerified(id, verified);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Facilities</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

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

      <Pagination meta={meta} page={page} onPageChange={setPage} />
    </div>
  );
}
