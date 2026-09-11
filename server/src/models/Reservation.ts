import { Schema, model, Document, Types } from 'mongoose';
import { RESERVATION_STATUS, PAYMENT_STATUS, ReservationStatus, PaymentStatus } from '../types/enums';

export interface IReservation extends Document {
  user: Types.ObjectId;
  facility: Types.ObjectId;
  slot: Types.ObjectId;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  status: ReservationStatus;
  paymentStatus: PaymentStatus;
  bookingCode: string;
  reminder24hSentAt?: Date;
  reminder2hSentAt?: Date;
}

const reservationSchema = new Schema<IReservation>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    facility: { type: Schema.Types.ObjectId, ref: 'Facility', required: true },
    slot: { type: Schema.Types.ObjectId, ref: 'Slot', required: true },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    price: { type: Number, default: 0 },
    status: { type: String, enum: RESERVATION_STATUS, default: 'CONFIRMED' },
    paymentStatus: { type: String, enum: PAYMENT_STATUS, default: 'DEMO_PAID' },
    bookingCode: { type: String, unique: true, sparse: true },
    reminder24hSentAt: { type: Date },
    reminder2hSentAt: { type: Date },
  },
  { timestamps: true },
);

reservationSchema.index({ user: 1, date: -1 });

export const Reservation = model<IReservation>('Reservation', reservationSchema);
