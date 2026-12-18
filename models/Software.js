import mongoose from 'mongoose';
import { imageSchema } from './_shared.js';

const softwareSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Software name is required'], trim: true, maxlength: 80, unique: true },
    logo: { type: imageSchema, default: () => ({}) },
    proficiency: { type: Number, min: 0, max: 100, default: 70 },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Software = mongoose.model('Software', softwareSchema);
