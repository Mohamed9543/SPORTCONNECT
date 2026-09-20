import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { messagesService } from '../../services/resourceService';
import type { Conversation, Message } from '../../services/resourceService';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { EmptyState } from '../../components/EmptyState';
import { getSocket } from '../../services/socket';

export function MessagesPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    messagesService.listConversations().then((convos) => {
      setConversations(convos);
      if (convos.length > 0) setActiveId(convos[0]._id);
    });

    const socket = getSocket();
    socket.on('message:new', (message: Message) => {
      const isActive = message.conversation === activeIdRef.current;
      if (isActive) {
        setMessages((prev) => [...prev, message]);
        if (message.sender !== user?._id) markActiveRead(message.conversation);
      }
      messagesService.listConversations().then((list) => {
        setConversations(
          isActive ? list.map((c) => (c._id === message.conversation ? { ...c, unreadCount: 0 } : c)) : list,
        );
        window.dispatchEvent(new Event('messages:unread-changed'));
      });
    });
    socket.on('conversation:typing', ({ conversationId, userId, isTyping }: any) => {
      if (conversationId === activeIdRef.current && userId !== user?._id) {
        setTypingUser(isTyping ? userId : null);
      }
    });

    return () => {
      socket.off('message:new');
      socket.off('conversation:typing');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    activeIdRef.current = activeId;
    if (!activeId) return;
    messagesService.listMessages(activeId).then(setMessages);
    getSocket().emit('conversation:join', activeId);
    markActiveRead(activeId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  function markActiveRead(id: string) {
    setConversations((prev) => prev && prev.map((c) => (c._id === id ? { ...c, unreadCount: 0 } : c)));
    messagesService
      .markRead(id)
      .then(() => window.dispatchEvent(new Event('messages:unread-changed')))
      .catch(() => {});
  }

  function handleTyping() {
    if (!activeId) return;
    getSocket().emit('conversation:typing', { conversationId: activeId, isTyping: true });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      getSocket().emit('conversation:typing', { conversationId: activeId, isTyping: false });
    }, 1500);
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!activeId || !text.trim()) return;
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('message:send', { conversationId: activeId, text: text.trim() });
    } else {
      const message = await messagesService.sendMessage(activeId, text.trim());
      setMessages((prev) => [...prev, message]);
    }
    setText('');
  }

  if (conversations === null) return <div className="text-center text-[var(--color-text-secondary)]">{t('common.loading')}</div>;

  if (conversations.length === 0) {
    return <EmptyState title={t('messages.emptyTitle')} description={t('messages.emptyDescription')} />;
  }

  const active = conversations.find((c) => c._id === activeId);
  const otherParticipant = active?.participants.find((p) => p._id !== user?._id);

  return (
    <div className="card grid h-[75vh] grid-cols-1 overflow-hidden md:grid-cols-3">
      <div className="border-b border-[var(--color-border)] md:border-b-0 md:border-r">
        {conversations.map((c) => {
          const other = c.participants.find((p) => p._id !== user?._id);
          return (
            <button
              key={c._id}
              onClick={() => setActiveId(c._id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-starthover:bg-black/5 dark:hover:bg-white/5 ${
                activeId === c._id ? 'bg-black/5 dark:bg-white/10' : ''
              }`}
            >
              {other?.avatar && <img src={other.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                  {other?.firstName} {other?.lastName}
                </p>
                <p className="truncate text-xs text-[var(--color-text-secondary)]">{c.lastMessage}</p>
              </div>
              {(c.unreadCount ?? 0) > 0 && (
                <span
                  className="inline-flex min-w-[1.25rem] shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] px-1.5 text-[11px] font-bold leading-5 text-white"
                  aria-label={`${c.unreadCount} ${t('messages.unreadBadge')}`}
                >
                  {(c.unreadCount ?? 0) > 9 ? '9+' : c.unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="col-span-2 flex flex-col">
        <div className="border-b border-[var(--color-border)] px-4 py-3">
          <p className="font-semibold text-[var(--color-text)]">
            {otherParticipant?.firstName} {otherParticipant?.lastName}
          </p>
          {typingUser && <p className="text-xs text-[var(--color-primary)]">{t('messages.typing')}</p>}
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {messages.map((m) => (
            <div
              key={m._id}
              className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                m.sender === user?._id
                  ? 'ml-auto bg-[var(--color-primary)] text-white'
                  : 'bg-black/5 dark:bg-white/10 text-[var(--color-text)]'
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>
        <form onSubmit={handleSend} className="flex gap-2 border-t border-[var(--color-border)] p-3">
          <input
            className="input"
            placeholder={t('messages.placeholder')}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              handleTyping();
            }}
          />
          <button type="submit" className="btn-primary">
            {t('common.send')}
          </button>
        </form>
      </div>
    </div>
  );
}
