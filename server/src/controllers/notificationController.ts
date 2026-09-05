import { Response } from 'express';
import { Notification } from '../models/Notification';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';

export async function listNotifications(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter = { user: req.user!.userId };

  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Notification.countDocuments(filter),
  ]);

  res.json({ success: true, data: notifications, meta: buildPaginationMeta(total, pagination) });
}

export async function markNotificationRead(req: AuthRequest, res: Response) {
  const notification = await Notification.findById(req.params.id);
  if (!notification) throw ApiError.notFound('Notification not found');
  if (notification.user.toString() !== req.user!.userId) throw ApiError.forbidden('Not your notification');
  notification.read = true;
  await notification.save();
  res.json({ success: true, data: notification });
}

export async function markAllNotificationsRead(req: AuthRequest, res: Response) {
  await Notification.updateMany({ user: req.user!.userId, read: false }, { read: true });
  res.json({ success: true, message: 'All notifications marked as read' });
}
