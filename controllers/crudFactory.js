import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { logActivity } from '../utils/logActivity.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stripProtected = (body = {}) => {
  const b = { ...body };
  ['_id', '__v', 'createdAt', 'updatedAt'].forEach((k) => delete b[k]);
  return b;
};

export function buildListQuery(req, { searchFields = [], filterFields = [], publicFilter = {}, defaultSort = 'displayOrder -createdAt' }) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
  const filter = {};

  for (const f of filterFields) {
    const v = req.query[f];
    if (typeof v === 'string' && v !== '') filter[f] = v === 'true' ? true : v === 'false' ? false : v; // strings only: blocks operator injection
  }
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  if (search && searchFields.length) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = searchFields.map((f) => ({ [f]: rx }));
  }
  if (!req.admin) Object.assign(filter, publicFilter); // public filter always wins

  const sort = typeof req.query.sort === 'string' && /^-?[a-zA-Z]+$/.test(req.query.sort) ? req.query.sort : defaultSort;
  return { filter, sort, page, limit };
}

export function makeCrud({ Model, entity, searchFields, filterFields, publicFilter, defaultSort, beforeDelete }) {
  const opts = { searchFields, filterFields, publicFilter, defaultSort };

  const list = asyncHandler(async (req, res) => {
    const { filter, sort, page, limit } = buildListQuery(req, opts);
    const [data, total] = await Promise.all([
      Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Model.countDocuments(filter),
    ]);
    res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  });

  const create = asyncHandler(async (req, res) => {
    const doc = await Model.create(stripProtected(req.body));
    logActivity(req, 'create', entity, doc._id);
    res.status(201).json({ success: true, data: doc });
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new ApiError(404, `${entity} not found`);
    doc.set(stripProtected(req.body));
    await doc.save();
    logActivity(req, 'update', entity, doc._id);
    res.json({ success: true, data: doc });
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new ApiError(404, `${entity} not found`);
    if (beforeDelete) await beforeDelete(doc);
    await doc.deleteOne();
    logActivity(req, 'delete', entity, doc._id);
    res.json({ success: true, message: `${entity} deleted` });
  });

  return { list, create, update, remove };
}

export { stripProtected };
