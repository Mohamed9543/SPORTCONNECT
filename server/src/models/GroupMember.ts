import { Schema, model, Document, Types } from 'mongoose';

export interface IGroupMember extends Document {
  group: Types.ObjectId;
  user: Types.ObjectId;
  role: 'MEMBER' | 'ADMIN';
}

const groupMemberSchema = new Schema<IGroupMember>(
  {
    group: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['MEMBER', 'ADMIN'], default: 'MEMBER' },
  },
  { timestamps: true },
);

groupMemberSchema.index({ group: 1, user: 1 }, { unique: true });

export const GroupMember = model<IGroupMember>('GroupMember', groupMemberSchema);
