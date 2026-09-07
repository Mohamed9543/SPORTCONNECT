import { Response } from 'express';
import { User } from '../models/User';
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
