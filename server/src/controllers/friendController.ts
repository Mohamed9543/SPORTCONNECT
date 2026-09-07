import { Response } from 'express';
import { FriendRequest } from '../models/FriendRequest';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

export async function listFriends(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const accepted = await FriendRequest.find({
    status: 'ACCEPTED',
    $or: [{ from: userId }, { to: userId }],
  }).populate('from to', 'firstName lastName avatar');

  const friends = accepted.map((fr) => (fr.from._id.toString() === userId ? fr.to : fr.from));
  res.json({ success: true, data: friends });
}

export async function listIncomingRequests(req: AuthRequest, res: Response) {
  const requests = await FriendRequest.find({ to: req.user!.userId, status: 'PENDING' }).populate(
    'from',
    'firstName lastName avatar',
  );
  res.json({ success: true, data: requests });
}

export async function sendFriendRequest(req: AuthRequest, res: Response) {
  const { userId: toUserId } = req.body;
  const fromUserId = req.user!.userId;

  if (toUserId === fromUserId) throw ApiError.badRequest('You cannot send a friend request to yourself');

  const existing = await FriendRequest.findOne({
    $or: [
      { from: fromUserId, to: toUserId },
      { from: toUserId, to: fromUserId },
    ],
  });
  if (existing) throw ApiError.conflict('A friend request already exists between these users');

  const request = await FriendRequest.create({ from: fromUserId, to: toUserId, status: 'PENDING' });
  await Notification.create({
    user: toUserId,
    type: 'FRIEND_REQUEST',
    title: 'New friend request',
    body: 'Someone wants to connect with you on SportConnect.',
  });

  res.status(201).json({ success: true, data: request });
}

export async function respondToFriendRequest(req: AuthRequest, res: Response) {
  const { accept } = req.body;
  const request = await FriendRequest.findById(req.params.id);
  if (!request) throw ApiError.notFound('Friend request not found');
  if (request.to.toString() !== req.user!.userId) throw ApiError.forbidden('This request is not addressed to you');
  if (request.status !== 'PENDING') throw ApiError.conflict('This request was already handled');

  request.status = accept ? 'ACCEPTED' : 'DECLINED';
  await request.save();

  if (accept) {
    await Notification.create({
      user: request.from,
      type: 'FRIEND_ACCEPTED',
      title: 'Friend request accepted',
      body: 'You have a new friend on SportConnect!',
    });
  }

  res.json({ success: true, data: request });
}

export async function removeFriend(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const request = await FriendRequest.findOne({
    _id: req.params.id,
    $or: [{ from: userId }, { to: userId }],
  });
  if (!request) throw ApiError.notFound('Friend request not found');
  await request.deleteOne();
  res.json({ success: true, message: 'Removed' });
}
