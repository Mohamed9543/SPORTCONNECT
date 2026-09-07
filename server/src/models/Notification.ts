import { Schema, model, Document, Types } from 'mongoose';

export type NotificationType =
  | 'RESERVATION_CONFIRMED'
  | 'RESERVATION_CANCELLED'
  | 'ACTIVITY_SOON'
  | 'ACTIVITY_FULL'
  | 'NEW_MESSAGE'
  | 'NEW_EVENT'
  | 'ACTIVITY_REMINDER'
  | 'REVIEW_PUBLISHED'
  | 'BADGE_AWARDED'
  | 'FRIEND_REQUEST'
  | 'FRIEND_ACCEPTED'
  | 'REPORT_RESOLVED';

export interface INotification extends Document {
  user: Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  read: boolean;
}

const notificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, default: '' },
    data: { type: Schema.Types.Mixed, default: {} },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

notificationSchema.index({ user: 1, createdAt: -1 });

export const Notification = model<INotification>('Notification', notificationSchema);
