import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { protect, optionalAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadImage } from '../middleware/upload.js';
import { loginRules, changePasswordRules, enquiryRules } from '../validators/index.js';
import * as auth from '../controllers/auth.controller.js';
import * as enq from '../controllers/enquiry.controller.js';
import * as dash from '../controllers/dashboard.controller.js';
import { uploadImageCtrl } from '../controllers/upload.controller.js';
import { portfolioCrud, getBySlug } from '../controllers/portfolio.controller.js';
import { serviceCrud, pricingCrud, testimonialCrud, softwareCrud } from '../controllers/resources.js';
import { makeSingleton } from '../controllers/singleton.controller.js';
import { Profile } from '../models/Profile.js';
import { Setting } from '../models/Setting.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' } });
const enquiryLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { success: false, message: 'Too many enquiries from this network. Please try again later.' } });

router.get('/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const database = states[mongoose.connection.readyState] || 'unknown';
  res.status(database === 'connected' ? 200 : 503).json({ success: true, service: 'FrameCraft Studio API', database, uptime: Math.round(process.uptime()) });
});

// Auth
router.post('/auth/login', loginLimiter, loginRules, validate, auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', protect, auth.me);
router.post('/auth/change-password', protect, changePasswordRules, validate, auth.changePassword);

// Generic helper: public GET (optionalAuth lets admins see drafts), admin writes
const mount = (path, crud) => {
  router.get(path, optionalAuth, crud.list);
  router.post(path, protect, crud.create);
  router.put(`${path}/:id`, protect, crud.update);
  router.delete(`${path}/:id`, protect, crud.remove);
};

mount('/portfolio', portfolioCrud);
router.get('/portfolio/:slug', optionalAuth, getBySlug);
mount('/services', serviceCrud);
mount('/pricing', pricingCrud);
mount('/testimonials', testimonialCrud);
mount('/software', softwareCrud);

// Singletons
const profile = makeSingleton(Profile, 'Profile');
const settings = makeSingleton(Setting, 'Setting');
router.get('/profile', profile.get);
router.put('/profile', protect, profile.update);
router.get('/settings', settings.get);
router.put('/settings', protect, settings.update);

// Enquiries
router.post('/enquiries', enquiryLimiter, enquiryRules, validate, enq.createEnquiry);
router.get('/enquiries/export/csv', protect, enq.exportEnquiriesCsv);
router.get('/enquiries', protect, enq.listEnquiries);
router.get('/enquiries/:id', protect, enq.getEnquiry);
router.put('/enquiries/:id', protect, enq.updateEnquiry);
router.delete('/enquiries/:id', protect, enq.deleteEnquiry);

// Dashboard + uploads
router.get('/dashboard/stats', protect, dash.stats);
router.get('/dashboard/recent-enquiries', protect, dash.recentEnquiries);
router.post('/uploads/image', protect, uploadImage, uploadImageCtrl);

export default router;
