import rateLimit from 'express-rate-limit';

// Tighter limit on credential-guessing surfaces (login, register, password reset)
// than the general /api limiter, to slow down brute-force and enumeration attempts.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});
