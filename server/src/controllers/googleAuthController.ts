import { Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { hashToken } from '../utils/tokens';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

const GOOGLE_CLIENT_IDS = [
  process.env.GOOGLE_WEB_CLIENT_ID,
  process.env.GOOGLE_ANDROID_CLIENT_ID,
  process.env.GOOGLE_IOS_CLIENT_ID,
].filter(Boolean) as string[];

const client = GOOGLE_CLIENT_IDS.length > 0 ? new OAuth2Client() : null;

function sanitizeUser(user: any) {
  const { password, __v, verificationTokenHash, resetPasswordTokenHash, refreshTokenHash, googleId, ...rest } =
    user.toObject ? user.toObject() : user;
  return rest;
}

export async function googleLogin(req: AuthRequest, res: Response) {
  if (!client || GOOGLE_CLIENT_IDS.length === 0) {
    throw ApiError.badRequest(
      'Google sign-in is not configured on this server. Set GOOGLE_WEB_CLIENT_ID (and android/ios variants) in .env.',
    );
  }

  const { idToken } = req.body;
  if (!idToken) throw ApiError.badRequest('idToken is required');

  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_IDS });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Invalid Google token');
  }

  if (!payload?.email) throw ApiError.unauthorized('Google token did not include an email');

  let user = await User.findOne({ email: payload.email });

  if (user) {
    // Link an existing local account to Google instead of creating a duplicate.
    if (user.authProvider !== 'google') {
      user.authProvider = 'google';
      user.googleId = payload.sub;
      user.emailVerified = true;
    }
  } else {
    user = await User.create({
      firstName: payload.given_name || 'SportConnect',
      lastName: payload.family_name || 'User',
      email: payload.email,
      avatar: payload.picture || '',
      authProvider: 'google',
      googleId: payload.sub,
      emailVerified: true,
    });
  }

  if (user.isSuspended) throw ApiError.forbidden('Account suspended');

  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role });
  const refreshToken = signRefreshToken({ userId: user._id.toString(), role: user.role });
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  res.json({ success: true, data: { user: sanitizeUser(user), accessToken, refreshToken } });
}

export function googleAuthStatus(_req: AuthRequest, res: Response) {
  res.json({ success: true, data: { configured: GOOGLE_CLIENT_IDS.length > 0 } });
}
