import { Schema, model, Document, Types } from 'mongoose';
import { TARGET_TYPES, TargetType } from '../types/enums';

export interface IFavorite extends Document {
  user: Types.ObjectId;
  targetType: TargetType;
  targetId: Types.ObjectId;
  list?: Types.ObjectId;
}

const favoriteSchema = new Schema<IFavorite>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: TARGET_TYPES, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    list: { type: Schema.Types.ObjectId, ref: 'FavoriteList' },
  },
  { timestamps: true },
);

favoriteSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });

export const Favorite = model<IFavorite>('Favorite', favoriteSchema);
