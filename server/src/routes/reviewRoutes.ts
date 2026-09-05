import { Router } from 'express';
import { body } from 'express-validator';
import { listReviewsForTarget, createReview } from '../controllers/reviewController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/:targetId', listReviewsForTarget);
router.post(
  '/',
  requireAuth,
  [
    body('targetType').notEmpty(),
    body('targetId').notEmpty(),
    body('rating').isInt({ min: 1, max: 5 }),
  ],
  validate,
  createReview,
);

export default router;
