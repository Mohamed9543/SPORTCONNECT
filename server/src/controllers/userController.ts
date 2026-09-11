import { Response } from 'express';
import { User } from '../models/User';
import { Favorite } from '../models/Favorite';
import { FavoriteList } from '../models/FavoriteList';
import { UserBadge } from '../models/UserBadge';
import { FriendRequest } from '../models/FriendRequest';
import { Notification } from '../models/Notification';
import { Reservation } from '../models/Reservation';
import { Activity } from '../models/Activity';
import { Review } from '../models/Review';
import { Payment } from '../models/Payment';
import { AuthRequest } from '../middleware/auth';
import { ApiError } from '../utils/ApiError';

const EDITABLE_FIELDS = ['firstName', 'lastName', 'city', 'bio', 'avatar', 'favoriteSports', 'skillLevel', 'availability'] as const;

export async function updateMe(req: AuthRequest, res: Response) {
  const user = await User.findById(req.user!.userId);
  if (!user) throw ApiError.notFound('User not found');

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      (user as any)[field] = req.body[field];
    }
  }

  await user.save();
  const { password, __v, ...rest } = user.toObject();
  res.json({ success: true, data: rest });
}

export async function getPublicProfile(req: AuthRequest, res: Response) {
  const user = await User.findById(req.params.id).select('firstName lastName avatar favoriteSports skillLevel points');
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: user });
}

/**
 * Exports the requesting user's own data as a single JSON document. Booking
 * history (reservations/payments) and content the user authored (reviews,
 * organized activities) are included for reference, since a user can
 * request their data at any time, not only right before deleting it.
 */
export async function exportMyData(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;

  const [user, reservations, payments, reviews, organizedActivities, favorites, badges] = await Promise.all([
    User.findById(userId),
    Reservation.find({ user: userId }),
    Payment.find({ user: userId }),
    Review.find({ user: userId }),
    Activity.find({ organizer: userId }),
    Favorite.find({ user: userId }),
    UserBadge.find({ user: userId }),
  ]);

  if (!user) throw ApiError.notFound('User not found');
  const { password, refreshTokenHash, verificationTokenHash, resetPasswordTokenHash, ...profile } = user.toObject();

  res.setHeader('Content-Disposition', 'attachment; filename="sportconnect-my-data.json"');
  res.json({
    exportedAt: new Date().toISOString(),
    profile,
    reservations,
    payments,
    reviews,
    organizedActivities,
    favorites,
    badges,
  });
}

/**
 * Deletes the account and the user's private/social data (favorites, lists,
 * badges, friend requests, notifications). Booking and review history is
 * kept as an orphaned historical record rather than deleted, the same way a
 * real business would retain transaction records after account closure.
 */
export async function deleteMyAccount(req: AuthRequest, res: Response) {
  const userId = req.user!.userId;
  const user = await User.findById(userId).select('+password');
  if (!user) throw ApiError.notFound('User not found');

  if (user.authProvider === 'local') {
    const { password } = req.body;
    if (!password || !(await user.comparePassword(password))) {
      throw ApiError.unauthorized('Incorrect password');
    }
  }

  await Promise.all([
    Favorite.deleteMany({ user: userId }),
    FavoriteList.deleteMany({ user: userId }),
    UserBadge.deleteMany({ user: userId }),
    FriendRequest.deleteMany({ $or: [{ from: userId }, { to: userId }] }),
    Notification.deleteMany({ user: userId }),
  ]);

  await user.deleteOne();
  res.json({ success: true, message: 'Account deleted' });
}
