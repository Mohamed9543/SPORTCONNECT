import { Schema, model, Document } from 'mongoose';

export interface IFeatureFlag extends Document {
  key: string;
  enabled: boolean;
  description?: string;
}

const featureFlagSchema = new Schema<IFeatureFlag>(
  {
    key: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: false },
    description: { type: String, default: '' },
  },
  { timestamps: true },
);

export const FeatureFlag = model<IFeatureFlag>('FeatureFlag', featureFlagSchema);

export const DEFAULT_FLAGS = [
  { key: 'ENABLE_GOOGLE_LOGIN', description: 'Show the Google sign-in button', enabled: false },
  { key: 'ENABLE_PUSH_NOTIFICATIONS', description: 'Enable mobile push notifications', enabled: false },
  { key: 'ENABLE_PAYMENTS', description: 'Enable real payment processing', enabled: false },
  { key: 'ENABLE_PREMIUM', description: 'Enable premium membership features', enabled: false },
  { key: 'ENABLE_CHAT', description: 'Enable real-time messaging', enabled: true },
];
