
import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);

if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const isProd = process.env.NODE_ENV === 'production';

if (isProd && process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters in production.');
  process.exit(1);
}

const e = process.env;

export const env = {
  nodeEnv: e.NODE_ENV || 'development',
  isProd,
  port: Number(e.PORT) || 5000,

  mongoUri: e.MONGODB_URI,

  jwtSecret: e.JWT_SECRET,
 

  clientUrls: (e.CLIENT_URLS || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),

  cloudinary: {
    cloudName: e.CLOUDINARY_CLOUD_NAME,
    apiKey: e.CLOUDINARY_API_KEY,
    apiSecret: e.CLOUDINARY_API_SECRET,
    enabled: Boolean(
      e.CLOUDINARY_CLOUD_NAME &&
      e.CLOUDINARY_API_KEY &&
      e.CLOUDINARY_API_SECRET
    ),
  },

  // Resend Email Configuration
  resend: {
    apiKey: e.RESEND_API_KEY,
  },

  email: {
    from: e.EMAIL_FROM || 'FrameCraft Studio <onboarding@resend.dev>',
  },

  notifyEmail: e.ADMIN_NOTIFY_EMAIL,

  seed: {
    name: e.SEED_ADMIN_NAME || 'Admin',
    email: e.SEED_ADMIN_EMAIL,
    password: e.SEED_ADMIN_PASSWORD,
  },
};
