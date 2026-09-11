import { Router } from 'express';
import { updateMe, getPublicProfile, exportMyData, deleteMyAccount } from '../controllers/userController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.patch('/me', requireAuth, updateMe);
router.get('/me/export', requireAuth, exportMyData);
router.delete('/me', requireAuth, deleteMyAccount);
router.get('/:id', requireAuth, getPublicProfile);

export default router;
