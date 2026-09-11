import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { User } from '../models/User';
import { UserRole } from '../types/enums';

export interface AuthRequest extends Request {
  user?: { userId: string; role: UserRole };
}

export async function requireAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Missing authentication token');
  }
  const token = header.slice('Bearer '.length);
  try {
    const payload = verifyToken(token);
    const user = await User.findById(payload.userId).select('_id role isSuspended lastActiveAt');
    if (!user) throw ApiError.unauthorized('User no longer exists');
    if (user.isSuspended) throw ApiError.forbidden('Account suspended');
    req.user = { userId: payload.userId, role: payload.role as UserRole };

    // Throttled DAU/MAU tracking: only writes once per 5 minutes per user
    // instead of on every request, to keep this cheap at scale.
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    if (!user.lastActiveAt || user.lastActiveAt.getTime() < fiveMinutesAgo) {
      User.updateOne({ _id: user._id }, { lastActiveAt: new Date() }).catch(() => undefined);
    }

    next();
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw ApiError.forbidden('You do not have permission to perform this action');
    }
    next();
  };
}
