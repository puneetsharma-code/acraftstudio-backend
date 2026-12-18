import mongoose from 'mongoose';
import { imageSchema, urlValidator } from './_shared.js';
import { addSlugHook } from '../utils/slug.js';

const portfolioSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 140 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    category: { type: String, required: [true, 'Category is required'], trim: true, index: true },
    thumbnail: { type: imageSchema, default: () => ({}) },
    videoUrl: { type: String, required: [true, 'Video URL is required'], trim: true, validate: urlValidator },
    videoProvider: { type: String, enum: ['youtube', 'vimeo', 'cloudinary', 'other'], default: 'youtube' },
    videoPublicId: { type: String, trim: true, default: '' },
    duration: { type: String, trim: true, maxlength: 20, default: '' },
    editingTools: [{ type: String, trim: true, maxlength: 60 }],
    isFeatured: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

portfolioSchema.index({ title: 'text', description: 'text' });
portfolioSchema.index({ isPublished: 1, displayOrder: 1, createdAt: -1 });
addSlugHook(portfolioSchema, 'title');

export const Portfolio = mongoose.model('Portfolio', portfolioSchema);
