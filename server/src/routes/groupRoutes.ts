import { Router } from 'express';
import { body } from 'express-validator';
import { listGroups, listMyGroups, getGroup, createGroup, joinGroup, leaveGroup } from '../controllers/groupController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', listGroups);
router.get('/mine', requireAuth, listMyGroups);
router.get('/:id', getGroup);
router.post('/', requireAuth, [body('name').notEmpty(), body('sport').notEmpty()], validate, createGroup);
router.post('/:id/join', requireAuth, joinGroup);
router.post('/:id/leave', requireAuth, leaveGroup);

export default router;
