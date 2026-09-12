import { Router } from 'express';
import {
  register,
  login,
  me,
  logout,
  refresh,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from '../controllers/authController';
import {
  registerValidator,
  loginValidator,
  refreshValidator,
  emailOnlyValidator,
  resetPasswordValidator,
} from '../validators/authValidators';
import { googleLogin, googleAuthStatus } from '../controllers/googleAuthController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { authLimiter } from '../middleware/authLimiter';
import { requireFeature } from '../middleware/requireFeature';

const router = Router();

router.post('/register', authLimiter, registerValidator, validate, register);
router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/refresh', authLimiter, refreshValidator, validate, refresh);
router.get('/me', requireAuth, me);
router.post('/logout', requireAuth, logout);

router.get('/verify-email/:token', verifyEmail);
router.post('/resend-verification', authLimiter, emailOnlyValidator, validate, resendVerification);
router.post('/forgot-password', authLimiter, emailOnlyValidator, validate, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPasswordValidator, validate, resetPassword);

router.get('/google/status', googleAuthStatus);
router.post('/google', authLimiter, requireFeature('ENABLE_GOOGLE_LOGIN'), googleLogin);

export default router;
