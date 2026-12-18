import mongoose from 'mongoose';
import { urlValidator } from './_shared.js';

export const ENQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'In Progress', 'Completed', 'Cancelled'];

const enquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String, required: [true, 'Email is required'], trim: true, lowercase: true, index: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    whatsapp: { type: String, required: [true, 'WhatsApp number is required'], trim: true, maxlength: 25 },
    companyName: { type: String, trim: true, maxlength: 120, default: '' },
    serviceType: { type: String, required: [true, 'Service is required'], trim: true, maxlength: 120, index: true },
    videoType: { type: String, trim: true, maxlength: 80, default: '' },
    videoDuration: { type: String, trim: true, maxlength: 60, default: '' },
    numberOfVideos: { type: Number, min: 1, max: 1000, default: 1 },
    budget: { type: String, trim: true, maxlength: 60, default: '' },
    deadline: { type: Date },
    referenceUrl: { type: String, trim: true, validate: urlValidator, default: '' },
    projectDescription: { type: String, required: [true, 'Project description is required'], trim: true, minlength: 10, maxlength: 3000 },
    footageLink: { type: String, trim: true, validate: urlValidator, default: '' },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'New', index: true },
    adminNotes: { type: String, trim: true, maxlength: 4000, default: '' },
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ fullName: 'text', email: 'text', companyName: 'text', projectDescription: 'text' });

export const Enquiry = mongoose.model('Enquiry', enquirySchema);
