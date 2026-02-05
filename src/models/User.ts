import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

// Onboarding sub-schemas
const OnboardingBasicInfoSchema = new Schema({
  visina: { type: String, default: '' },
  tezina: { type: String, default: '' },
  godine: { type: String, default: '' },
  cilj: { type: String, default: '' },
}, { _id: false });

const OnboardingNutritionInfoSchema = new Schema({
  brojObroka: { type: String, default: '' },
  alergije: { type: String, default: '' },
  oboljenja: { type: String, default: '' },
  ciljKilaze: { type: String, default: '' },
}, { _id: false });

const OnboardingTrainingInfoSchema = new Schema({
  brojTreningaNedeljno: { type: String, default: '' },
  iskustvo: { type: String, default: '' },
  vrstaTreninga: { type: String, default: '' },
  povrede: { type: String, default: '' },
  oboljenja: { type: String, default: '' },
}, { _id: false });

const OnboardingDataSchema = new Schema({
  basicInfo: { type: OnboardingBasicInfoSchema, default: () => ({}) },
  nutritionInfo: { type: OnboardingNutritionInfoSchema, default: () => ({}) },
  trainingInfo: { type: OnboardingTrainingInfoSchema, default: () => ({}) },
  completedAt: { type: Date },
}, { _id: false });

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  name: string;
  language: 'en' | 'ru' | 'sr';
  onboardingCompleted: boolean;
  onboardingData: {
    basicInfo: {
      visina: string;
      tezina: string;
      godine: string;
      cilj: string;
    };
    nutritionInfo: {
      brojObroka: string;
      alergije: string;
      oboljenja: string;
      ciljKilaze: string;
    };
    trainingInfo: {
      brojTreningaNedeljno: string;
      iskustvo: string;
      vrstaTreninga: string;
      povrede: string;
      oboljenja: string;
    };
    completedAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    language: {
      type: String,
      enum: ['en', 'ru', 'sr'],
      default: 'en',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    onboardingData: {
      type: OnboardingDataSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>('User', UserSchema);
