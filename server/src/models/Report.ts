import { Schema, model, Document, Types } from 'mongoose';

export const REPORT_TARGET_TYPES = ['User', 'Club', 'Facility', 'Activity', 'Event', 'Message', 'Review'] as const;
export type ReportTargetType = (typeof REPORT_TARGET_TYPES)[number];

export type ReportStatus = 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'REJECTED';

export interface IReport extends Document {
  reporter: Types.ObjectId;
  targetType: ReportTargetType;
  targetId: Types.ObjectId;
  reason: string;
  description?: string;
  status: ReportStatus;
}

const reportSchema = new Schema<IReport>(
  {
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: REPORT_TARGET_TYPES, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: { type: String, required: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 1000 },
    status: { type: String, enum: ['PENDING', 'REVIEWING', 'RESOLVED', 'REJECTED'], default: 'PENDING' },
  },
  { timestamps: true },
);

reportSchema.index({ status: 1, createdAt: -1 });

export const Report = model<IReport>('Report', reportSchema);
