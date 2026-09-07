import { Router } from 'express';
import { getMyCalendar, downloadIcs } from '../controllers/calendarController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, getMyCalendar);
router.get('/:type/:id.ics', requireAuth, downloadIcs);

export default router;
