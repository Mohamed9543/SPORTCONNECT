import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import { SPORTS, SKILL_LEVELS, USER_ROLES, SkillLevel, UserRole } from '../types/enums';

export interface IUser extends Document {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  avatar?: string;
  city?: string;
  bio?: string;
  favoriteSports: string[];
  skillLevel: SkillLevel;
  availability?: string[];
  role: UserRole;
  isSuspended: boolean;
  emailVerified: boolean;
  verificationTokenHash?: string;
  verificationTokenExpires?: Date;
  resetPasswordTokenHash?: string;
  resetPasswordExpires?: Date;
  refreshTokenHash?: string;
  comparePassword(candidate: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    avatar: { type: String, default: '' },
    city: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 500 },
    favoriteSports: { type: [String], enum: SPORTS, default: [] },
    skillLevel: { type: String, enum: SKILL_LEVELS, default: 'Beginner' },
    availability: { type: [String], default: [] },
    role: { type: String, enum: USER_ROLES, default: 'USER' },
    isSuspended: { type: Boolean, default: false },
    // Defaults to true so existing/seeded accounts aren't locked out; registration
    // explicitly sets this false and sends a verification link.
    emailVerified: { type: Boolean, default: true },
    verificationTokenHash: { type: String, select: false },
    verificationTokenExpires: { type: Date, select: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    refreshTokenHash: { type: String, select: false },
  },
  { timestamps: true },
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export const User = model<IUser>('User', userSchema);
