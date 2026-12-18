import mongoose from 'mongoose';
import { imageSchema, urlValidator } from './_shared.js';

export const DEFAULT_CATEGORIES = [
  'YouTube Videos', 'Instagram Reels', 'YouTube Shorts', 'Wedding Films', 'Cinematic Videos',
  'Commercial Ads', 'Podcast Editing', 'Gaming Videos', 'Motion Graphics', 'Travel Videos',
];

const link = { type: String, trim: true, validate: urlValidator, default: '' };

const settingSchema = new mongoose.Schema(
  {
    siteName: { type: String, trim: true, default: 'FrameCraft Studio', maxlength: 80 },
    tagline: { type: String, trim: true, default: 'Freelance video editing for creators and brands', maxlength: 160 },
    logo: { type: imageSchema, default: () => ({}) },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '', maxlength: 25 },
    whatsappNumber: { type: String, trim: true, default: '', maxlength: 20 }, // digits with country code, e.g. 919876543210
    calendlyUrl: link,
    socialLinks: { instagram: link, linkedin: link, youtube: link, twitter: link },
    portfolioCategories: { type: [String], default: DEFAULT_CATEGORIES },
    trustedBy: [{ name: { type: String, trim: true, maxlength: 80 }, logo: { type: imageSchema, default: () => ({}) } }],
    seo: {
      title: { type: String, trim: true, maxlength: 70, default: 'FrameCraft Studio | Freelance Video Editor' },
      description: { type: String, trim: true, maxlength: 170, default: 'Professional freelance video editing for YouTube, Reels, weddings, ads and cinematic films.' },
      ogImage: { type: imageSchema, default: () => ({}) },
      siteUrl: link,
    },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);
