import { Response } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

export async function listConversations(req: AuthRequest, res: Response) {
  const conversations = await Conversation.find({ participants: req.user!.userId })
    .populate('participants', 'firstName lastName avatar')
    .sort({ lastMessageAt: -1 });
  res.json({ success: true, data: conversations });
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
