import { Admin } from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken, cookieOptions, COOKIE_NAME } from '../middleware/auth.js';
import { logActivity } from '../utils/logActivity.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: String(email).toLowerCase() }).select('+password');
  // same message for unknown email / wrong password (no account enumeration)
  if (!admin || !admin.isActive || !(await admin.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  admin.lastLoginAt = new Date();
  await admin.save({ validateModifiedOnly: true });
  req.admin = admin;
  logActivity(req, 'login', 'Admin', admin._id);
  res.cookie(COOKIE_NAME, signToken(admin._id.toString()), cookieOptions);
  res.json({ success: true, data: admin });
});

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
  res.json({ success: true, message: 'Logged out' });
};

export const me = (req, res) => res.json({ success: true, data: req.admin });

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  admin.password = newPassword;
  await admin.save();
  logActivity(req, 'change-password', 'Admin', admin._id);
  res.json({ success: true, message: 'Password updated' });
});
