import { Schema, model, Document, Types } from 'mongoose';
import { geoPointSchema, GeoPoint } from './shared/geoPoint';
import { SPORTS, PRICE_RANGE, APPROVAL_STATUS, PriceRange, ApprovalStatus } from '../types/enums';

export interface IClub extends Document {
  name: string;
  description: string;
  sports: string[];
  logo: string;
  coverImage: string;
  photos: string[];
  location: GeoPoint;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  rating: number;
  reviewCount: number;
  openingHours: Record<string, { open: string; close: string } | null>;
  amenities: string[];
  priceRange: PriceRange;
  owner: Types.ObjectId;
  status: ApprovalStatus;
  verified: boolean;
  deletedAt?: Date;
}

const clubSchema = new Schema<IClub>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    sports: { type: [String], enum: SPORTS, default: [] },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    photos: { type: [String], default: [] },
    location: { type: geoPointSchema, required: true },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    openingHours: { type: Schema.Types.Mixed, default: {} },
    amenities: { type: [String], default: [] },
    priceRange: { type: String, enum: PRICE_RANGE, default: '$$' },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: APPROVAL_STATUS, default: 'APPROVED' },
    verified: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

clubSchema.index({ location: '2dsphere' });
clubSchema.index({ name: 'text', description: 'text' });

export const Club = model<IClub>('Club', clubSchema);
