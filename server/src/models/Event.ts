import { Schema, model, Document, Types } from 'mongoose';
import { geoPointSchema, GeoPoint } from './shared/geoPoint';
import { SPORTS } from '../types/enums';

export interface IEvent extends Document {
  title: string;
  description: string;
  sport: string;
  image: string;
  organizer: Types.ObjectId;
  location: GeoPoint;
  address: string;
  date: string;
  startTime: string;
  participants: Types.ObjectId[];
  maxParticipants?: number;
  deletedAt?: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    sport: { type: String, enum: SPORTS, required: true },
    image: { type: String, default: '' },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: geoPointSchema, required: true },
    address: { type: String, default: '' },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    participants: { type: [Schema.Types.ObjectId], ref: 'User', default: [] },
    maxParticipants: { type: Number },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

eventSchema.index({ location: '2dsphere' });

export const Event = model<IEvent>('Event', eventSchema);
