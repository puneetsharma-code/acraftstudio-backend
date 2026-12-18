import { ActivityLog } from '../models/ActivityLog.js';

export function logActivity(req, action, entity, entityId, meta) {
  ActivityLog.create({ admin: req.admin?._id, action, entity, entityId, meta, ip: req.ip }).catch(() => {});
}
