import { Router } from 'express';
import { body } from 'express-validator';
import {
  getDashboardStats,
  listUsers,
  setUserSuspension,
  deleteUser,
  listAdminClubs,
  listAdminFacilities,
  moderateClub,
  moderateFacility,
  setClubVerified,
  setFacilityVerified,
  listAdminActivities,
  deleteAdminActivity,
  listAdminReviews,
  deleteAdminReview,
  listAdminReservations,
  listAuditLogs,
} from '../controllers/adminController';
import { listReports, updateReportStatus } from '../controllers/reportController';
import { listAdminEvents, deleteAdminEvent } from '../controllers/eventController';
import { listAdminGroups, deleteAdminGroup } from '../controllers/groupController';
import { listFeatureFlags, setFeatureFlag } from '../controllers/featureFlagController';
import { getAnalytics } from '../controllers/analyticsController';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.use(requireAuth, requireRole('ADMIN', 'MODERATOR'));

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);

router.get('/users', listUsers);
router.patch('/users/:id/suspension', setUserSuspension);
router.delete('/users/:id', deleteUser);

router.get('/clubs', listAdminClubs);
router.patch('/clubs/:id/status', moderateClub);
router.patch('/clubs/:id/verified', setClubVerified);
router.get('/facilities', listAdminFacilities);
router.patch('/facilities/:id/status', moderateFacility);
router.patch('/facilities/:id/verified', setFacilityVerified);

router.get('/activities', listAdminActivities);
router.delete('/activities/:id', deleteAdminActivity);

router.get('/events', listAdminEvents);
router.delete('/events/:id', deleteAdminEvent);

router.get('/groups', listAdminGroups);
router.delete('/groups/:id', deleteAdminGroup);

router.get('/reviews', listAdminReviews);
router.delete('/reviews/:id', deleteAdminReview);

router.get('/reservations', listAdminReservations);

router.get('/audit-logs', listAuditLogs);

router.get('/feature-flags', listFeatureFlags);
router.patch('/feature-flags/:key', [body('enabled').isBoolean()], validate, setFeatureFlag);

router.get('/reports', listReports);
router.patch(
  '/reports/:id',
  [body('status').isIn(['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'])],
  validate,
  updateReportStatus,
);

export default router;
