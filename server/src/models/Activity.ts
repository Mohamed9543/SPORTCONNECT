import { Schema, model, Document, Types } from 'mongoose';
import { geoPointSchema, GeoPoint } from './shared/geoPoint';
import { SPORTS, SKILL_LEVELS, ACTIVITY_STATUS, SkillLevel, ActivityStatus } from '../types/enums';

export interface IActivity extends Document {
  title: string;
  description: string;
  sport: string;
  image: string;
  organizer: Types.ObjectId;
  facility?: Types.ObjectId;
  location: GeoPoint;
  address: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  maxParticipants: number;
  participants: Types.ObjectId[];
  price: number;
  skillLevel: SkillLevel;
  status: ActivityStatus;
  deletedAt?: Date;
  reminder24hSentAt?: Date;
  reminder2hSentAt?: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    sport: { type: String, enum: SPORTS, required: true },
    image: { type: String, default: '' },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    facility: { type: Schema.Types.ObjectId, ref: 'Facility' },
    location: { type: geoPointSchema, required: true },
    address: { type: String, default: '' },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    maxParticipants: { type: Number, required: true, min: 1 },
    participants: { type: [Schema.Types.ObjectId], ref: 'User', default: [] },
    price: { type: Number, default: 0 },
    skillLevel: { type: String, enum: SKILL_LEVELS, default: 'Beginner' },
    status: { type: String, enum: ACTIVITY_STATUS, default: 'OPEN' },
    deletedAt: { type: Date },
    reminder24hSentAt: { type: Date },
    reminder2hSentAt: { type: Date },
  },
  { timestamps: true },
);

activitySchema.index({ location: '2dsphere' });
activitySchema.index({ date: 1 });

export const Activity = model<IActivity>('Activity', activitySchema);
