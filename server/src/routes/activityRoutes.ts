import { Router } from 'express';
import {
  listActivities,
  listMyActivities,
  getActivity,
  createActivity,
  updateActivity,
  deleteActivity,
  joinActivity,
  leaveActivity,
} from '../controllers/activityController';
import { activityValidator } from '../validators/activityValidators';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', listActivities);
router.get('/mine', requireAuth, listMyActivities);
router.get('/:id', getActivity);
router.post('/', requireAuth, activityValidator, validate, createActivity);
router.put('/:id', requireAuth, updateActivity);
router.delete('/:id', requireAuth, deleteActivity);
router.post('/:id/join', requireAuth, joinActivity);
router.delete('/:id/leave', requireAuth, leaveActivity);

export default router;
