import { Router } from 'express';
import {
  listFacilities,
  getFacility,
  getFacilitySlots,
  createFacility,
  updateFacility,
  deleteFacility,
} from '../controllers/facilityController';
import { facilityValidator } from '../validators/facilityValidators';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', listFacilities);
router.get('/:id', getFacility);
router.get('/:id/slots', getFacilitySlots);
router.post('/', requireAuth, requireRole('ORGANIZER', 'ADMIN'), facilityValidator, validate, createFacility);
router.put('/:id', requireAuth, requireRole('ORGANIZER', 'ADMIN'), updateFacility);
router.delete('/:id', requireAuth, requireRole('ORGANIZER', 'ADMIN'), deleteFacility);

export default router;
