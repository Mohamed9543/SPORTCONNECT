import { Router } from 'express';
import { listSports, getSport } from '../controllers/sportController';

const router = Router();

router.get('/', listSports);
router.get('/:id', getSport);

export default router;
