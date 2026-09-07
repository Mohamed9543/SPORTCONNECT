import { Schema, model, Document, Types } from 'mongoose';

export type PaymentProvider = 'demo';
export type PaymentTxStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED' | 'CANCELLED';

export interface IPayment extends Document {
  user: Types.ObjectId;
  reservation: Types.ObjectId;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  transactionId: string;
  status: PaymentTxStatus;
}

const paymentSchema = new Schema<IPayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation', required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'TND' },
    provider: { type: String, enum: ['demo'], default: 'demo' },
    transactionId: { type: String, required: true, unique: true },
    status: { type: String, enum: ['PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'CANCELLED'], default: 'PENDING' },
  },
  { timestamps: true },
);

export const Payment = model<IPayment>('Payment', paymentSchema);
