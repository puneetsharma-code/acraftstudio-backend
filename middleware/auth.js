
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const COOKIE_NAME = 'fc_token';

// Cookie without fixed expiration
export const cookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
};

// JWT without expiration
export const signToken = (id) => {
  return jwt.sign({ id }, env.jwtSecret);
};

async function resolveAdmin(req) {
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) return null;

  const { id } = jwt.verify(token, env.jwtSecret);

  const admin = await Admin.findById(id);

  return admin && admin.isActive ? admin : null;
}

// Attaches req.admin if a valid cookie exists, never blocks.
export const optionalAuth = asyncHandler(async (req, res, next) => {
  try {
    const admin = await resolveAdmin(req);

    if (admin) {
      req.admin = admin;
    }
  } catch {
    // Ignore invalid token for public routes
  }

  next();
});

// Protects admin-only routes
export const protect = asyncHandler(async (req, res, next) => {
  const admin = await resolveAdmin(req);

  if (!admin) {
    throw new ApiError(401, 'Authentication required');
  }

  req.admin = admin;

  next();
});

// Role-based authorization
export const authorize = (...roles) => (req, res, next) => {
  return roles.includes(req.admin?.role)
    ? next()
    : next(new ApiError(403, 'You do not have permission to do this'));
};
