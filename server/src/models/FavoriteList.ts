import { Schema, model, Document, Types } from 'mongoose';

export interface IFavoriteList extends Document {
  user: Types.ObjectId;
  name: string;
}

const favoriteListSchema = new Schema<IFavoriteList>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
  },
  { timestamps: true },
);

export const FavoriteList = model<IFavoriteList>('FavoriteList', favoriteListSchema);
