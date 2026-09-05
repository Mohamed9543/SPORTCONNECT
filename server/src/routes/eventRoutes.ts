import { Router } from 'express';
import { body } from 'express-validator';
import { listEvents, getEvent, createEvent, updateEvent, deleteEvent } from '../controllers/eventController';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', listEvents);
router.get('/:id', getEvent);
router.post(
  '/',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  [body('title').notEmpty(), body('sport').notEmpty(), body('date').notEmpty()],
  validate,
  createEvent,
);
router.put('/:id', requireAuth, requireRole('ORGANIZER', 'ADMIN'), updateEvent);
router.delete('/:id', requireAuth, requireRole('ORGANIZER', 'ADMIN'), deleteEvent);

export default router;
