import { Schema, model, Document, Types } from 'mongoose';
import { geoPointSchema, GeoPoint } from './shared/geoPoint';
import { FACILITY_TYPES, SPORTS, APPROVAL_STATUS, ApprovalStatus, FacilityType } from '../types/enums';

export interface IFacility extends Document {
  name: string;
  type: FacilityType;
  sport: string;
  description: string;
  photos: string[];
  location: GeoPoint;
  address: string;
  capacity: number;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  openingHours: Record<string, { open: string; close: string } | null>;
  club?: Types.ObjectId;
  owner: Types.ObjectId;
  status: ApprovalStatus;
  verified: boolean;
  deletedAt?: Date;
}

const facilitySchema = new Schema<IFacility>(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: FACILITY_TYPES, required: true },
    sport: { type: String, enum: SPORTS, required: true },
    description: { type: String, default: '' },
    photos: { type: [String], default: [] },
    location: { type: geoPointSchema, required: true },
    address: { type: String, default: '' },
    capacity: { type: Number, default: 10 },
    pricePerHour: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    amenities: { type: [String], default: [] },
    openingHours: { type: Schema.Types.Mixed, default: {} },
    club: { type: Schema.Types.ObjectId, ref: 'Club' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: APPROVAL_STATUS, default: 'APPROVED' },
    verified: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

facilitySchema.index({ location: '2dsphere' });
facilitySchema.index({ name: 'text', description: 'text' });

export const Facility = model<IFacility>('Facility', facilitySchema);
