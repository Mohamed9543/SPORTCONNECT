import { Router } from 'express';
import { listClubs, getClub, createClub, updateClub, deleteClub } from '../controllers/clubController';
import { clubValidator } from '../validators/clubValidators';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', listClubs);
router.get('/:id', getClub);
router.post('/', requireAuth, requireRole('ORGANIZER', 'ADMIN'), clubValidator, validate, createClub);
router.put('/:id', requireAuth, requireRole('ORGANIZER', 'ADMIN'), updateClub);
router.delete('/:id', requireAuth, requireRole('ORGANIZER', 'ADMIN'), deleteClub);

export default router;
