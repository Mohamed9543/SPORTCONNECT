import { Response } from 'express';
import { User } from '../models/User';
import { signToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

function sanitizeUser(user: any) {
  const { password, __v, ...rest } = user.toObject ? user.toObject() : user;
  return rest;
}

export async function register(req: AuthRequest, res: Response) {
  const { firstName, lastName, email, password, city } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({ firstName, lastName, email, password, city });
  const token = signToken({ userId: user._id.toString(), role: user.role });

  res.status(201).json({ success: true, data: { user: sanitizeUser(user), token } });
}

export async function login(req: AuthRequest, res: Response) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (user.isSuspended) throw ApiError.forbidden('Account suspended');

  const token = signToken({ userId: user._id.toString(), role: user.role });
  res.json({ success: true, data: { user: sanitizeUser(user), token } });
}

export async function me(req: AuthRequest, res: Response) {
  const user = await User.findById(req.user!.userId);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: { user: sanitizeUser(user) } });
}

export async function logout(_req: AuthRequest, res: Response) {
  res.json({ success: true, message: 'Logged out' });
}
