import { asyncHandler } from '../utils/asyncHandler.js';
import { stripProtected } from './crudFactory.js';
import { logActivity } from '../utils/logActivity.js';

// Profile and Setting hold exactly one document.
export function makeSingleton(Model, entity) {
  const get = asyncHandler(async (req, res) => {
    const doc = (await Model.findOne()) || (await Model.create({}));
    res.json({ success: true, data: doc });
  });

  const update = asyncHandler(async (req, res) => {
    const doc = (await Model.findOne()) || new Model();
    doc.set(stripProtected(req.body));
    await doc.save();
    logActivity(req, 'update', entity, doc._id);
    res.json({ success: true, data: doc });
  });

  return { get, update };
}
