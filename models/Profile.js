import mongoose from 'mongoose';
import { imageSchema } from './_shared.js';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 80, default: 'Your Name' },
    title: { type: String, trim: true, maxlength: 120, default: 'Freelance Video Editor' },
    headline: { type: String, trim: true, maxlength: 200, default: '' },
    profileImage: { type: imageSchema, default: () => ({}) },
    about: { type: String, trim: true, maxlength: 4000, default: '' },
    journey: { type: String, trim: true, maxlength: 4000, default: '' },
    philosophy: { type: String, trim: true, maxlength: 3000, default: '' },
    creativeApproach: { type: String, trim: true, maxlength: 3000, default: '' },
    experience: [
      {
        role: { type: String, trim: true, maxlength: 120 },
        company: { type: String, trim: true, maxlength: 120 },
        period: { type: String, trim: true, maxlength: 60 },
        description: { type: String, trim: true, maxlength: 1000 },
      },
    ],
    achievements: [{ type: String, trim: true, maxlength: 300 }],
    skills: [
      {
        name: { type: String, trim: true, required: true, maxlength: 60 },
        level: { type: Number, min: 0, max: 100, default: 70 },
      },
    ],
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
