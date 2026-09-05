import { Router } from 'express';
import { register, login, me, logout } from '../controllers/authController';
import { registerValidator, loginValidator } from '../validators/authValidators';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.get('/me', requireAuth, me);
router.post('/logout', requireAuth, logout);

export default router;
