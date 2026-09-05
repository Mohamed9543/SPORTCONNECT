import { Schema, model, Document } from 'mongoose';

export interface ISport extends Document {
  name: string;
  description: string;
  icon: string;
  color: string;
  clubCount: number;
  activityCount: number;
}

const sportSchema = new Schema<ISport>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '' },
    color: { type: String, default: '#00C853' },
    clubCount: { type: Number, default: 0 },
    activityCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Sport = model<ISport>('Sport', sportSchema);
