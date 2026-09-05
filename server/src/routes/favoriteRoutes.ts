import { Router } from 'express';
import { body } from 'express-validator';
import { listFavorites, addFavorite, removeFavorite } from '../controllers/favoriteController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listFavorites);
router.post(
  '/',
  requireAuth,
  [body('targetType').notEmpty(), body('targetId').notEmpty()],
  validate,
  addFavorite,
);
router.delete('/:id', requireAuth, removeFavorite);

export default router;
