import { Schema, model, Document, Types } from 'mongoose';

export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'UNAVAILABLE';

export interface ISlot extends Document {
  facility: Types.ObjectId;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;
  status: SlotStatus;
}

const slotSchema = new Schema<ISlot>(
  {
    facility: { type: Schema.Types.ObjectId, ref: 'Facility', required: true },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    status: { type: String, enum: ['AVAILABLE', 'BOOKED', 'UNAVAILABLE'], default: 'AVAILABLE' },
  },
  { timestamps: true },
);

slotSchema.index({ facility: 1, date: 1, startTime: 1 }, { unique: true });

export const Slot = model<ISlot>('Slot', slotSchema);
