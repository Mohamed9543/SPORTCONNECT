import { Router } from 'express';
import {
  getMyDashboard,
  listMyClubs,
  listMyFacilities,
  listMyReservations,
} from '../controllers/clubOwnerController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.use(requireAuth, requireRole('ORGANIZER', 'ADMIN'));

router.get('/dashboard', getMyDashboard);
router.get('/clubs', listMyClubs);
router.get('/facilities', listMyFacilities);
router.get('/reservations', listMyReservations);

export default router;
