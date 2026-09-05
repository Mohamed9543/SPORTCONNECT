import { Router } from 'express';
import {
  listReservations,
  getReservation,
  createReservation,
  cancelReservation,
} from '../controllers/reservationController';
import { reservationValidator } from '../validators/reservationValidators';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listReservations);
router.post('/', requireAuth, reservationValidator, validate, createReservation);
router.get('/:id', requireAuth, getReservation);
router.patch('/:id/cancel', requireAuth, cancelReservation);

export default router;
