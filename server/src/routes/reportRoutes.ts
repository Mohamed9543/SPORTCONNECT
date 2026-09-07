import { Router } from 'express';
import { body } from 'express-validator';
import { createReport } from '../controllers/reportController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post(
  '/',
  requireAuth,
  [body('targetType').notEmpty(), body('targetId').notEmpty(), body('reason').trim().notEmpty()],
  validate,
  createReport,
);

export default router;
