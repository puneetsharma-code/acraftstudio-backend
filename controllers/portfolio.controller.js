import { Portfolio } from '../models/Portfolio.js';
import { makeCrud } from './crudFactory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { destroyAsset } from '../config/cloudinary.js';

export const portfolioCrud = makeCrud({
  Model: Portfolio,
  entity: 'Portfolio',
  searchFields: ['title', 'description', 'editingTools', 'category'],
  filterFields: ['category', 'isFeatured', 'isPublished', 'videoProvider'],
  publicFilter: { isPublished: true },
  defaultSort: 'displayOrder -createdAt',
  beforeDelete: (doc) => destroyAsset(doc.thumbnail?.publicId),
});

export const getBySlug = asyncHandler(async (req, res) => {
  const filter = { slug: String(req.params.slug) };
  if (!req.admin) filter.isPublished = true;
  const doc = await Portfolio.findOne(filter).lean();
  if (!doc) throw new ApiError(404, 'Project not found');
  res.json({ success: true, data: doc });
});
