import { Router } from 'express';
import { listMyPayments, getPayment, paymentWebhook } from '../controllers/paymentController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listMyPayments);
router.get('/:id', requireAuth, getPayment);
router.post('/webhook', paymentWebhook);

export default router;
