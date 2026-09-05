import { Router } from 'express';
import {
  getDashboardStats,
  listUsers,
  setUserSuspension,
  deleteUser,
  moderateClub,
  moderateFacility,
  listAdminActivities,
  deleteAdminActivity,
} from '../controllers/adminController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.use(requireAuth, requireRole('ADMIN', 'MODERATOR'));

router.get('/stats', getDashboardStats);

router.get('/users', listUsers);
router.patch('/users/:id/suspension', setUserSuspension);
router.delete('/users/:id', deleteUser);

router.patch('/clubs/:id/status', moderateClub);
router.patch('/facilities/:id/status', moderateFacility);

router.get('/activities', listAdminActivities);
router.delete('/activities/:id', deleteAdminActivity);

export default router;
