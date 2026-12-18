import mongoose from 'mongoose';
import { imageSchema } from './_shared.js';

const testimonialSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: [true, 'Client name is required'], trim: true, maxlength: 100 },
    clientImage: { type: imageSchema, default: () => ({}) },
    projectType: { type: String, trim: true, maxlength: 100, default: '' },
    review: { type: String, required: [true, 'Review is required'], trim: true, maxlength: 1500 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    projectDate: { type: Date },
    isApproved: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);
