import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { uploadBuffer } from '../config/cloudinary.js';

export const uploadImageCtrl = asyncHandler(async (req, res) => {
  if (!env.cloudinary.enabled) throw new ApiError(503, 'Image upload is not configured. Add Cloudinary keys to .env, or paste an image URL instead.');
  if (!req.file) throw new ApiError(400, 'No image file provided (field name: image)');
  const result = await uploadBuffer(req.file.buffer);
  res.status(201).json({ success: true, data: { url: result.secure_url, publicId: result.public_id } });
});
