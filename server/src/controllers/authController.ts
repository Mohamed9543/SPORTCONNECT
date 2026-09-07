import { Response } from 'express';
import { User } from '../models/User';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { generateSecureToken, hashToken } from '../utils/tokens';
import { sendMail, verificationEmailHtml, resetPasswordEmailHtml } from '../utils/email';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

function sanitizeUser(user: any) {
  const { password, __v, verificationTokenHash, resetPasswordTokenHash, refreshTokenHash, ...rest } =
    user.toObject ? user.toObject() : user;
  return rest;
}

async function issueTokenPair(user: InstanceType<typeof User>) {
  const accessToken = signAccessToken({ userId: user._id.toString(), role: user.role });
  const refreshToken = signRefreshToken({ userId: user._id.toString(), role: user.role });
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  return { accessToken, refreshToken };
}

async function sendVerificationEmail(user: InstanceType<typeof User>) {
  const { raw, hash } = generateSecureToken();
  user.verificationTokenHash = hash;
  user.verificationTokenExpires = new Date(Date.now() + VERIFICATION_TTL_MS);
  await user.save();

  const link = `${env.clientUrl}/verify-email/${raw}`;
  await sendMail({ to: user.email, subject: 'Verify your SportConnect email', html: verificationEmailHtml(link) });
}

export async function register(req: AuthRequest, res: Response) {
  const { firstName, lastName, email, password, city } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({ firstName, lastName, email, password, city, emailVerified: false });
  const { accessToken, refreshToken } = await issueTokenPair(user);

  sendVerificationEmail(user).catch(() => undefined);

  res.status(201).json({ success: true, data: { user: sanitizeUser(user), accessToken, refreshToken } });
}

export async function login(req: AuthRequest, res: Response) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (user.isSuspended) throw ApiError.forbidden('Account suspended');

  const { accessToken, refreshToken } = await issueTokenPair(user);
  res.json({ success: true, data: { user: sanitizeUser(user), accessToken, refreshToken } });
}

export async function refresh(req: AuthRequest, res: Response) {
  const { refreshToken } = req.body;
  if (!refreshToken) throw ApiError.badRequest('refreshToken is required');

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(payload.userId).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw ApiError.unauthorized('Refresh token has been revoked');
  }
  if (user.isSuspended) throw ApiError.forbidden('Account suspended');

  const tokens = await issueTokenPair(user);
  res.json({ success: true, data: tokens });
}

export async function me(req: AuthRequest, res: Response) {
  const user = await User.findById(req.user!.userId);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: { user: sanitizeUser(user) } });
}

export async function logout(req: AuthRequest, res: Response) {
  await User.findByIdAndUpdate(req.user!.userId, { $unset: { refreshTokenHash: 1 } });
  res.json({ success: true, message: 'Logged out' });
}

export async function verifyEmail(req: AuthRequest, res: Response) {
  const { token } = req.params;
  const hash = hashToken(token);

  const user = await User.findOne({ verificationTokenHash: hash }).select(
    '+verificationTokenHash +verificationTokenExpires',
  );
  if (!user || !user.verificationTokenExpires || user.verificationTokenExpires.getTime() < Date.now()) {
    throw ApiError.badRequest('Invalid or expired verification link');
  }

  user.emailVerified = true;
  user.verificationTokenHash = undefined;
  user.verificationTokenExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Email verified successfully' });
}

export async function resendVerification(req: AuthRequest, res: Response) {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond success to avoid leaking whether an email is registered.
  if (user && !user.emailVerified) {
    await sendVerificationEmail(user);
  }

  res.json({ success: true, message: 'If an account exists and is unverified, a verification email was sent.' });
}

export async function forgotPassword(req: AuthRequest, res: Response) {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (user) {
    const { raw, hash } = generateSecureToken();
    user.resetPasswordTokenHash = hash;
    user.resetPasswordExpires = new Date(Date.now() + RESET_TTL_MS);
    await user.save();

    const link = `${env.clientUrl}/reset-password/${raw}`;
    await sendMail({ to: user.email, subject: 'Reset your SportConnect password', html: resetPasswordEmailHtml(link) });
  }

  res.json({ success: true, message: 'If an account exists, a password reset email was sent.' });
}

export async function resetPassword(req: AuthRequest, res: Response) {
  const { token } = req.params;
  const { password } = req.body;
  const hash = hashToken(token);

  const user = await User.findOne({ resetPasswordTokenHash: hash }).select(
    '+resetPasswordTokenHash +resetPasswordExpires',
  );
  if (!user || !user.resetPasswordExpires || user.resetPasswordExpires.getTime() < Date.now()) {
    throw ApiError.badRequest('Invalid or expired reset link');
  }

  user.password = password;
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpires = undefined;
  user.refreshTokenHash = undefined; // invalidate existing sessions
  await user.save();

  res.json({ success: true, message: 'Password reset successfully. Please log in again.' });
}
