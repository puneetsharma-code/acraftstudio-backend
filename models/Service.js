import mongoose from 'mongoose';
import { imageSchema } from './_shared.js';
import { addSlugHook } from '../utils/slug.js';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 1500, default: '' },
    image: { type: imageSchema, default: () => ({}) },
    deliverables: [{ type: String, trim: true, maxlength: 200 }],
    features: [{ type: String, trim: true, maxlength: 200 }],
    deliveryTime: { type: String, trim: true, maxlength: 60, default: '' },
    startingPrice: { type: Number, min: 0, default: null },
    currency: { type: String, trim: true, default: 'INR', maxlength: 5 },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

addSlugHook(serviceSchema, 'title');
export const Service = mongoose.model('Service', serviceSchema);
