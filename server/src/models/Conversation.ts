import { Schema, model, Document, Types } from 'mongoose';

export interface IConversation extends Document {
  participants: Types.ObjectId[];
  lastMessage?: string;
  lastMessageAt?: Date;
  /** Per-participant last-read timestamp, keyed by user id. Absent on legacy docs. */
  lastRead?: Map<string, Date>;
}

const conversationSchema = new Schema<IConversation>(
  {
    participants: { type: [Schema.Types.ObjectId], ref: 'User', required: true },
    lastMessage: { type: String, default: '' },
    lastMessageAt: { type: Date },
    lastRead: { type: Map, of: Date, default: undefined },
  },
  { timestamps: true },
);

conversationSchema.index({ participants: 1 });

export const Conversation = model<IConversation>('Conversation', conversationSchema);
