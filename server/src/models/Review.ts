import { Schema, model, Document, Types } from 'mongoose';
import { TARGET_TYPES, TargetType } from '../types/enums';

export interface IReview extends Document {
  user: Types.ObjectId;
  targetType: TargetType;
  targetId: Types.ObjectId;
  reservation?: Types.ObjectId;
  rating: number;
  comment: string;
}

const reviewSchema = new Schema<IReview>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: TARGET_TYPES, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reservation: { type: Schema.Types.ObjectId, ref: 'Reservation' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true },
);

reviewSchema.index({ user: 1, reservation: 1 }, { unique: true, partialFilterExpression: { reservation: { $type: 'objectId' } } });
reviewSchema.index({ targetType: 1, targetId: 1 });

export const Review = model<IReview>('Review', reviewSchema);
