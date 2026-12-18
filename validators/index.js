import { body } from 'express-validator';

export const loginRules = [
  body('email').isEmail().withMessage('Enter a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().notEmpty().withMessage('Password is required').isLength({ max: 200 }),
];

export const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword').isString().isLength({ min: 8, max: 200 }).withMessage('New password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('New password needs a letter').matches(/\d/).withMessage('New password needs a number'),
];

const optionalUrl = (f) => body(f).optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage(`${f} must be a valid URL starting with http(s)://`);

export const enquiryRules = [
  body('fullName').isString().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters'),
  body('email').isEmail().withMessage('Enter a valid email address').normalizeEmail({ gmail_remove_dots: false }),
  body('whatsapp').isString().trim().matches(/^\+?[0-9\s-]{7,20}$/).withMessage('Enter a valid WhatsApp number (digits, optional +)'),
  body('companyName').optional({ values: 'falsy' }).isString().trim().isLength({ max: 120 }),
  body('serviceType').isString().trim().notEmpty().withMessage('Select a service').isLength({ max: 120 }),
  body('videoType').optional({ values: 'falsy' }).isString().trim().isLength({ max: 80 }),
  body('videoDuration').optional({ values: 'falsy' }).isString().trim().isLength({ max: 60 }),
  body('numberOfVideos').optional({ values: 'falsy' }).isInt({ min: 1, max: 1000 }).withMessage('Number of videos must be 1-1000').toInt(),
  body('budget').optional({ values: 'falsy' }).isString().trim().isLength({ max: 60 }),
  body('deadline').optional({ values: 'falsy' }).isISO8601().withMessage('Enter a valid deadline date').toDate(),
  optionalUrl('referenceUrl'),
  optionalUrl('footageLink'),
  body('projectDescription').isString().trim().isLength({ min: 10, max: 3000 }).withMessage('Describe your project in 10-3000 characters'),
];
