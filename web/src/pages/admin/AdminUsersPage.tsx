import { useEffect, useState } from 'react';
import { adminService } from '../../services/resourceService';
import type { User } from '../../types';

export function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');

  function load() {
    adminService.users({ search: search || undefined }).then((r) => setUsers(r.data));
  }

  useEffect(() => {
    const handle = setTimeout(load, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function toggleSuspension(u: User) {
    await adminService.setSuspension(u._id, !u.isSuspended);
    load();
  }

  async function removeUser(u: User) {
    if (!confirm(`Delete ${u.firstName} ${u.lastName}? This cannot be undone.`)) return;
    await adminService.deleteUser(u._id);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Users</h1>
      <input
        className="input mt-4 max-w-sm"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-[var(--color-border)] last:border-0">
                <td className="px-4 py-3 font-medium text-[var(--color-text)]">
                  {u.firstName} {u.lastName}
                </td>
                <td className="px-4 py-3 text-[var(--color-text-secondary)]">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="pill">{u.role}</span>
                </td>
                <td className="px-4 py-3">
                  {u.isSuspended ? (
                    <span className="pill bg-red-100 text-red-700">Suspended</span>
                  ) : (
                    <span className="pill bg-green-100 text-green-700">Active</span>
                  )}
                </td>
                <td className="flex gap-2 px-4 py-3">
                  <button onClick={() => toggleSuspension(u)} className="text-xs font-semibold text-amber-600">
                    {u.isSuspended ? 'Reactivate' : 'Suspend'}
                  </button>
                  <button onClick={() => removeUser(u)} className="text-xs font-semibold text-red-600">
                    Delete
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
