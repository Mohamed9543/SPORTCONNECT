import { Response } from 'express';
import { Payment } from '../models/Payment';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';

export async function listMyPayments(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter = { user: req.user!.userId };

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('reservation')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Payment.countDocuments(filter),
  ]);

  res.json({ success: true, data: payments, meta: buildPaginationMeta(total, pagination) });
}

export async function getPayment(req: AuthRequest, res: Response) {
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw ApiError.notFound('Payment not found');
  if (payment.user.toString() !== req.user!.userId && req.user!.role !== 'ADMIN') {
    throw ApiError.forbidden('You cannot view this payment');
  }
  res.json({ success: true, data: payment });
}

/**
 * Placeholder webhook for a future real payment provider (Stripe, Flouci,
 * etc.): validates a shared secret and updates the matching payment's status.
 * Not wired to any real processor yet — see PAYMENT_WEBHOOK_SECRET in
 * .env.example.
 */
export async function paymentWebhook(req: AuthRequest, res: Response) {
  const providedSecret = req.headers['x-webhook-secret'];
  const expectedSecret = process.env.PAYMENT_WEBHOOK_SECRET;

  if (!expectedSecret || providedSecret !== expectedSecret) {
    throw ApiError.unauthorized('Invalid webhook signature');
  }

  const { transactionId, status } = req.body;
  const payment = await Payment.findOneAndUpdate({ transactionId }, { status }, { new: true });
  if (!payment) throw ApiError.notFound('Payment not found');

  res.json({ success: true, data: payment });
}
