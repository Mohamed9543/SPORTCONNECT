import { Router } from 'express';
import { body } from 'express-validator';
import {
  listFavoriteLists,
  createFavoriteList,
  renameFavoriteList,
  deleteFavoriteList,
} from '../controllers/favoriteListController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/', listFavoriteLists);
router.post('/', [body('name').trim().notEmpty()], validate, createFavoriteList);
router.put('/:id', [body('name').trim().notEmpty()], validate, renameFavoriteList);
router.delete('/:id', deleteFavoriteList);

export default router;
