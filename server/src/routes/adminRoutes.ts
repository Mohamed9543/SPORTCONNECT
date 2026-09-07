import { Router } from 'express';
import { body } from 'express-validator';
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
import { listReports, updateReportStatus } from '../controllers/reportController';
import { validate } from '../middleware/validate';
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

router.get('/reports', listReports);
router.patch(
  '/reports/:id',
  [body('status').isIn(['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'])],
  validate,
  updateReportStatus,
);

export default router;
