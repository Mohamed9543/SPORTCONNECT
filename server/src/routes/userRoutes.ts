import { Router } from 'express';
import { updateMe, getPublicProfile } from '../controllers/userController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.patch('/me', requireAuth, updateMe);
router.get('/:id', requireAuth, getPublicProfile);

export default router;
