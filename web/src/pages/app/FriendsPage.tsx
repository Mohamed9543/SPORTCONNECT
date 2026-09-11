import { useEffect, useState } from 'react';
import { friendsService } from '../../services/resourceService';
import type { FriendUser, FriendRequestItem, FriendSuggestion } from '../../services/resourceService';
import { useLanguage } from '../../contexts/LanguageContext';
import { EmptyState } from '../../components/EmptyState';
import { getApiErrorMessage } from '../../services/api';

export function FriendsPage() {
  const { t } = useLanguage();
  const [friends, setFriends] = useState<FriendUser[] | null>(null);
  const [incoming, setIncoming] = useState<FriendRequestItem[] | null>(null);
  const [suggestions, setSuggestions] = useState<FriendSuggestion[] | null>(null);
  const [userId, setUserId] = useState('');
  const [message, setMessage] = useState('');

  function load() {
    friendsService.list().then(setFriends);
    friendsService.incoming().then(setIncoming);
    friendsService.suggestions().then(setSuggestions);
  }

  useEffect(load, []);

  async function sendRequest(id?: string) {
    setMessage('');
    const target = (id ?? userId).trim();
    try {
      await friendsService.send(target);
      setUserId('');
      setMessage(t('friends.requestSent'));
      friendsService.suggestions().then(setSuggestions);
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
      <h1 className="text-2xl font-bold text-[var(--color-text)]">{t('friends.title')}</h1>

      <section className="card p-5">
        <h2 className="mb-2 font-bold text-[var(--color-text)]">{t('friends.addFriendHeading')}</h2>
        <p className="mb-3 text-xs text-[var(--color-text-secondary)]">
          {t('friends.addFriendHint')}
        </p>
        <div className="flex gap-2">
          <input className="input" placeholder={t('friends.userIdPlaceholder')} value={userId} onChange={(e) => setUserId(e.target.value)} />
          <button onClick={() => sendRequest()} className="btn-primary whitespace-nowrap">
            {t('friends.sendRequest')}
          </button>
        </div>
        {message && <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{message}</p>}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('friends.suggestionsHeading')}</h2>
        {suggestions === null ? (
          <p className="text-[var(--color-text-secondary)]">{t('common.loading')}</p>
        ) : suggestions.length === 0 ? (
          <EmptyState title={t('friends.noSuggestions')} description={t('friends.noSuggestionsDesc')} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {suggestions.map((s) => (
              <div key={s._id} className="card flex flex-col items-center gap-2 p-4 text-center">
                {s.avatar ? (
                  <img src={s.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-lg font-bold text-[var(--color-primary)]">
                    {s.firstName[0]}
                  </div>
                )}
                <div>
                  <p className="font-medium text-[var(--color-text)]">
                    {s.firstName} {s.lastName}
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {[s.city, s.favoriteSports[0]].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <button onClick={() => sendRequest(s._id)} className="btn-secondary w-full text-xs">
                  {t('friends.add')}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('friends.incomingRequests')}</h2>
        {incoming === null ? (
          <p className="text-[var(--color-text-secondary)]">{t('common.loading')}</p>
        ) : incoming.length === 0 ? (
          <EmptyState title={t('friends.noPendingRequests')} />
        ) : (
          <div className="space-y-2">
            {incoming.map((r) => (
              <div key={r._id} className="card flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {r.from.avatar && <img src={r.from.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
                  <span className="font-medium text-[var(--color-text)]">
                    {r.from.firstName} {r.from.lastName}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => respond(r._id, true)} className="btn-primary">
                    {t('common.accept')}
                  </button>
                  <button onClick={() => respond(r._id, false)} className="btn-secondary">
                    {t('common.decline')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--color-text)]">{t('friends.myFriends')}</h2>
        {friends === null ? (
          <p className="text-[var(--color-text-secondary)]">{t('common.loading')}</p>
        ) : friends.length === 0 ? (
          <EmptyState title={t('friends.noFriendsYet')} description={t('friends.noFriendsDesc')} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {friends.map((f) => (
              <div key={f._id} className="card flex items-center gap-3 p-4">
                {f.avatar && <img src={f.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
                <span className="font-medium text-[var(--color-text)]">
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
