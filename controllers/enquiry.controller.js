import { Enquiry, ENQUIRY_STATUSES } from '../models/Enquiry.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { buildListQuery } from './crudFactory.js';
import { logActivity } from '../utils/logActivity.js';
import { sendEnquiryNotification, sendClientConfirmation } from '../services/email.js';

const PUBLIC_FIELDS = ['fullName', 'email', 'whatsapp', 'companyName', 'serviceType', 'videoType', 'videoDuration',
  'numberOfVideos', 'budget', 'deadline', 'referenceUrl', 'projectDescription', 'footageLink'];

export const createEnquiry = asyncHandler(async (req, res) => {
  const success = { success: true, message: 'Thank you! Your enquiry has been received. I will reply within 24 hours.' };
  if (req.body.website) return res.status(201).json(success); // honeypot: bots fill hidden field, pretend success

  const data = {};
  for (const f of PUBLIC_FIELDS) if (req.body[f] !== undefined && req.body[f] !== '') data[f] = req.body[f];
  const enquiry = await Enquiry.create(data); // status/adminNotes cannot be set by the public

  // Emails are best-effort: the enquiry is already saved, so a mail failure must not fail the request.
  Promise.allSettled([sendEnquiryNotification(enquiry), sendClientConfirmation(enquiry)]).then((r) =>
    r.forEach((x) => x.status === 'rejected' && console.error('Email error:', x.reason?.message))
  );
  res.status(201).json(success);
});

const listOpts = {
  searchFields: ['fullName', 'email', 'companyName', 'projectDescription', 'whatsapp'],
  filterFields: ['serviceType', 'status'],
  defaultSort: '-createdAt',
};

export const listEnquiries = asyncHandler(async (req, res) => {
  const { filter, sort, page, limit } = buildListQuery(req, listOpts);
  const [data, total] = await Promise.all([
    Enquiry.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Enquiry.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
});

export const getEnquiry = asyncHandler(async (req, res) => {
  const doc = await Enquiry.findById(req.params.id).lean();
  if (!doc) throw new ApiError(404, 'Enquiry not found');
  res.json({ success: true, data: doc });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const doc = await Enquiry.findById(req.params.id);
  if (!doc) throw new ApiError(404, 'Enquiry not found');
  if (req.body.status !== undefined) {
    if (!ENQUIRY_STATUSES.includes(req.body.status)) throw new ApiError(400, 'Invalid status');
    doc.status = req.body.status;
  }
  if (req.body.adminNotes !== undefined) doc.adminNotes = req.body.adminNotes;
  await doc.save();
  logActivity(req, 'update', 'Enquiry', doc._id, { status: doc.status });
  res.json({ success: true, data: doc });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const doc = await Enquiry.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Enquiry not found');
  logActivity(req, 'delete', 'Enquiry', doc._id);
  res.json({ success: true, message: 'Enquiry deleted' });
});

// CSV cells beginning with = + - @ can execute as formulas in Excel, so neutralise them.
const csvCell = (v) => {
  let s = v instanceof Date ? v.toISOString() : v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const exportEnquiriesCsv = asyncHandler(async (req, res) => {
  const { filter, sort } = buildListQuery(req, listOpts);
  const rows = await Enquiry.find(filter).sort(sort).limit(5000).lean();
  const cols = ['createdAt', 'status', 'fullName', 'email', 'whatsapp', 'companyName', 'serviceType', 'videoType', 'videoDuration',
    'numberOfVideos', 'budget', 'deadline', 'referenceUrl', 'footageLink', 'projectDescription', 'adminNotes'];
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(`\uFEFF${csv}`);
});
