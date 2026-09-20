import { Response } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

// Unread = messages sent by someone else after this user's lastRead marker.
// Legacy conversations without a lastRead entry count all of the other
// participants' messages as unread until the conversation is marked read.
async function countUnread(conversation: { _id: unknown; lastRead?: Map<string, Date> }, userId: string): Promise<number> {
  const since = conversation.lastRead?.get(userId);
  const query: Record<string, unknown> = { conversation: conversation._id, sender: { $ne: userId } };
  if (since) query.createdAt = { $gt: since };
  return Message.countDocuments(query);
}

export async function listConversations(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const conversations = await Conversation.find({ participants: userId })
    .populate('participants', 'firstName lastName avatar')
    .sort({ lastMessageAt: -1 });
  const counts = await Promise.all(conversations.map((c) => countUnread(c, userId)));
  const data = conversations.map((c, i) => {
    const obj = c.toObject() as unknown as Record<string, unknown>;
    delete obj.lastRead;
    return { ...obj, unreadCount: counts[i] };
  });
  res.json({ success: true, data });
}

export async function markConversationRead(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  if (!conversation.participants.some((p) => p.toString() === userId)) {
    throw ApiError.forbidden('You are not part of this conversation');
  }
  await Conversation.updateOne({ _id: conversation._id }, { $set: { [`lastRead.${userId}`]: new Date() } });
  res.json({ success: true, data: { unreadCount: 0 } });
}

export async function getUnreadCount(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const conversations = await Conversation.find({ participants: userId });
  const counts = await Promise.all(conversations.map((c) => countUnread(c, userId)));
  res.json({ success: true, data: { count: counts.reduce((a, b) => a + b, 0) } });
}

export async function startConversation(req: AuthRequest, res: Response) {
  const { participantId } = req.body;
  const userId = req.user!.userId;

  let conversation = await Conversation.findOne({
    participants: { $all: [userId, participantId], $size: 2 },
  });

  if (!conversation) {
    conversation = await Conversation.create({ participants: [userId, participantId] });
  }

  res.status(201).json({ success: true, data: conversation });
}

export async function listMessages(req: AuthRequest, res: Response) {
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  if (!conversation.participants.some((p) => p.toString() === req.user!.userId)) {
    throw ApiError.forbidden('You are not part of this conversation');
  }

  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 });
  res.json({ success: true, data: messages });
}

export async function sendMessage(req: AuthRequest, res: Response) {
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) throw ApiError.notFound('Conversation not found');
  if (!conversation.participants.some((p) => p.toString() === req.user!.userId)) {
    throw ApiError.forbidden('You are not part of this conversation');
  }

  const { text } = req.body;
  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user!.userId,
    text,
    readBy: [req.user!.userId],
  });

  conversation.lastMessage = text;
  conversation.lastMessageAt = new Date();
  // The sender has implicitly read everything up to their own message.
  if (!conversation.lastRead) conversation.lastRead = new Map();
  conversation.lastRead.set(req.user!.userId, new Date());
  await conversation.save();

  const recipients = conversation.participants.filter((p) => p.toString() !== req.user!.userId);
  await Notification.insertMany(
    recipients.map((recipient) => ({
      user: recipient,
      type: 'NEW_MESSAGE',
      title: 'New message',
      body: text.slice(0, 100),
    })),
  );

  res.status(201).json({ success: true, data: message });
}
