import mongoose from 'mongoose';

// Reusable sub-schema for images stored on Cloudinary (or any URL)
export const imageSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

export const urlValidator = {
  validator: (v) => !v || /^https?:\/\/\S+$/i.test(v),
  message: 'Must be a valid http(s) URL',
};
