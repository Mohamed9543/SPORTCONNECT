import { Router } from 'express';
import { listMyBadges, getLeaderboard } from '../controllers/gamificationController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/badges', requireAuth, listMyBadges);
router.get('/leaderboard', requireAuth, getLeaderboard);

export default router;
