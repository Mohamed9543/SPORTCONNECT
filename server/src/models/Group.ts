import { Schema, model, Document, Types } from 'mongoose';
import { SPORTS } from '../types/enums';

export interface IGroup extends Document {
  name: string;
  description: string;
  sport: string;
  image: string;
  city: string;
  owner: Types.ObjectId;
  memberCount: number;
}

const groupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    sport: { type: String, enum: SPORTS, required: true },
    image: { type: String, default: '' },
    city: { type: String, default: '' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    memberCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Group = model<IGroup>('Group', groupSchema);
