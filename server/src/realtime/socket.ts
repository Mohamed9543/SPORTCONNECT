import type { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { Notification } from '../models/Notification';
import { env } from '../config/env';

interface AuthedSocket extends Socket {
  userId?: string;
}

const LOCALHOST_ORIGIN = /^http:\/\/localhost:\d+$/;

let io: SocketIOServer | null = null;
const onlineUsers = new Map<string, Set<string>>(); // userId -> set of socket ids

export function getIo(): SocketIOServer | null {
  return io;
}

export function initSocket(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.nodeEnv === 'production' ? env.clientUrl : LOCALHOST_ORIGIN,
      credentials: true,
    },
  });

  io.use((socket: AuthedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) throw new Error('Missing token');
      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket: AuthedSocket) => {
    const userId = socket.userId!;

    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId)!.add(socket.id);
    io!.emit('presence:update', { userId, online: true });

    socket.on('conversation:join', async (conversationId: string) => {
      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;
      const isParticipant = conversation.participants.some((p) => p.toString() === userId);
      if (!isParticipant) return;
      socket.join(`conversation:${conversationId}`);
    });

    socket.on('conversation:typing', ({ conversationId, isTyping }: { conversationId: string; isTyping: boolean }) => {
      socket.to(`conversation:${conversationId}`).emit('conversation:typing', { conversationId, userId, isTyping });
    });

    socket.on('message:send', async ({ conversationId, text }: { conversationId: string; text: string }) => {
      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;
      const isParticipant = conversation.participants.some((p) => p.toString() === userId);
      if (!isParticipant || !text?.trim()) return;

      const message = await Message.create({
        conversation: conversationId,
        sender: userId,
        text: text.trim(),
        readBy: [userId],
      });

      conversation.lastMessage = text.trim();
      conversation.lastMessageAt = new Date();
      await conversation.save();

      io!.to(`conversation:${conversationId}`).emit('message:new', message);

      const recipients = conversation.participants.filter((p) => p.toString() !== userId);
      await Notification.insertMany(
        recipients.map((recipient) => ({
          user: recipient,
          type: 'NEW_MESSAGE',
          title: 'New message',
          body: text.trim().slice(0, 100),
        })),
      );
      recipients.forEach((r) => io!.to(`user:${r.toString()}`).emit('notification:new'));
    });

    socket.on('message:read', async ({ conversationId }: { conversationId: string }) => {
      await Message.updateMany(
        { conversation: conversationId, readBy: { $ne: userId } },
        { $addToSet: { readBy: userId } },
      );
      socket.to(`conversation:${conversationId}`).emit('message:read', { conversationId, userId });
    });

    socket.join(`user:${userId}`);

    socket.on('disconnect', () => {
      const sockets = onlineUsers.get(userId);
      sockets?.delete(socket.id);
      if (sockets && sockets.size === 0) {
        onlineUsers.delete(userId);
        io!.emit('presence:update', { userId, online: false });
      }
    });
  });

  return io;
}

export function isUserOnline(userId: string): boolean {
  return onlineUsers.has(userId);
}
