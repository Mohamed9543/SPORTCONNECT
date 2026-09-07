import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

// Tighter limit on credential-guessing surfaces (login, register, password reset)
// than the general /api limiter, to slow down brute-force and enumeration attempts.
// Skipped in the test environment: the test suite legitimately registers many
// users per file against a single shared app instance, which isn't the
// brute-force pattern this limiter exists to catch.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});
