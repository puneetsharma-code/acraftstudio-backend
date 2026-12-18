import mongoose from 'mongoose';
import { addSlugHook } from '../utils/slug.js';

const pricingSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Package name is required'], trim: true, maxlength: 80 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    currency: { type: String, trim: true, default: 'INR', maxlength: 5 },
    priceNote: { type: String, trim: true, maxlength: 120, default: 'per video, starting' },
    deliveryTime: { type: String, trim: true, maxlength: 60, default: '' },
    features: [{ type: String, trim: true, maxlength: 200 }],
    revisions: { type: Number, min: 0, default: 1 },
    ctaLabel: { type: String, trim: true, maxlength: 40, default: 'Choose this package' },
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

addSlugHook(pricingSchema, 'name');
export const PricingPackage = mongoose.model('PricingPackage', pricingSchema);
