import { useEffect, useState } from 'react';
import { friendsService } from '../../services/resourceService';
import type { FriendUser, FriendRequestItem } from '../../services/resourceService';
import { EmptyState } from '../../components/EmptyState';
import { getApiErrorMessage } from '../../services/api';

export function FriendsPage() {
  const [friends, setFriends] = useState<FriendUser[] | null>(null);
  const [incoming, setIncoming] = useState<FriendRequestItem[] | null>(null);
  const [userId, setUserId] = useState('');
  const [message, setMessage] = useState('');

  function load() {
    friendsService.list().then(setFriends);
    friendsService.incoming().then(setIncoming);
  }

  useEffect(load, []);

  async function sendRequest() {
    setMessage('');
    try {
      await friendsService.send(userId.trim());
      setUserId('');
      setMessage('Friend request sent!');
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    }
  }

  async function respond(id: string, accept: boolean) {
    await friendsService.respond(id, accept);
    load();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Friends</h1>

      <section className="card p-5">
        <h2 className="mb-2 font-bold text-slate-900">Add a friend</h2>
        <p className="mb-3 text-xs text-[var(--color-text-secondary)]">
          Paste a user's ID to send them a friend request (find it via the admin users list or their profile).
        </p>
        <div className="flex gap-2">
          <input className="input" placeholder="User ID" value={userId} onChange={(e) => setUserId(e.target.value)} />
          <button onClick={sendRequest} className="btn-primary whitespace-nowrap">
            Send request
          </button>
        </div>
        {message && <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{message}</p>}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Incoming requests</h2>
        {incoming === null ? (
          <p className="text-slate-400">Loading...</p>
        ) : incoming.length === 0 ? (
          <EmptyState title="No pending requests" />
        ) : (
          <div className="space-y-2">
            {incoming.map((r) => (
              <div key={r._id} className="card flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {r.from.avatar && <img src={r.from.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
                  <span className="font-medium text-slate-800">
                    {r.from.firstName} {r.from.lastName}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => respond(r._id, true)} className="btn-primary">
                    Accept
                  </button>
                  <button onClick={() => respond(r._id, false)} className="btn-secondary">
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">My friends</h2>
        {friends === null ? (
          <p className="text-slate-400">Loading...</p>
        ) : friends.length === 0 ? (
          <EmptyState title="No friends yet" description="Send a friend request to get started." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {friends.map((f) => (
              <div key={f._id} className="card flex items-center gap-3 p-4">
                {f.avatar && <img src={f.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
                <span className="font-medium text-slate-800">
                  {f.firstName} {f.lastName}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
