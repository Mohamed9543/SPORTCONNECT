import { Schema, model, Document, Types } from 'mongoose';

export interface IUserBadge extends Document {
  user: Types.ObjectId;
  badgeKey: string;
  awardedAt: Date;
}

const userBadgeSchema = new Schema<IUserBadge>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  badgeKey: { type: String, required: true },
  awardedAt: { type: Date, default: Date.now },
});

userBadgeSchema.index({ user: 1, badgeKey: 1 }, { unique: true });

export const UserBadge = model<IUserBadge>('UserBadge', userBadgeSchema);
