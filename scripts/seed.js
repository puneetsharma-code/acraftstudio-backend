// Usage: npm run seed
// Creates the first admin (from SEED_ADMIN_* in .env) and fills EMPTY collections with editable placeholders.
// It never overwrites existing data and never invents clients, testimonials or portfolio videos.
import { env } from '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { Service } from '../models/Service.js';
import { PricingPackage } from '../models/PricingPackage.js';
import { Software } from '../models/Software.js';
import { Profile } from '../models/Profile.js';
import { Setting } from '../models/Setting.js';

const services = [
  ['YouTube Video Editing', '3-5 days', 'Story-driven edits that keep viewers watching: tight pacing, captions, sound mix and thumbnails-ready cuts.'],
  ['Instagram Reels Editing', '1-2 days', 'Vertical, scroll-stopping reels with beat-synced cuts, trending-style captions and clean audio.'],
  ['YouTube Shorts Editing', '1-2 days', 'Fast, punchy Shorts cut for retention with hooks, captions and loop-friendly endings.'],
  ['Podcast Video Editing', '2-4 days', 'Multi-camera podcast edits, audio cleanup, highlight clips and social cutdowns.'],
  ['Wedding Video Editing', '7-14 days', 'Emotional wedding films and highlight reels with colour-matched footage and licensed-music pacing.'],
  ['Cinematic Video Editing', '5-10 days', 'Film-style edits with considered pacing, grading, sound design and subtle motion work.'],
  ['Corporate Video Editing', '3-7 days', 'Clear, professional edits for company profiles, training and internal communication.'],
  ['Promotional Video Editing', '3-6 days', 'Promos that present your product or event with a strong hook and call to action.'],
  ['Advertisement Video Editing', '3-7 days', 'Short-form and broadcast-style ads cut to platform specs with multiple aspect ratios.'],
  ['Gaming Video Editing', '2-4 days', 'High-energy gameplay montages, highlights and stream cutdowns with effects and sound hits.'],
  ['Travel Video Editing', '4-8 days', 'Travel films with smooth transitions, speed ramps, music-led pacing and colour grading.'],
  ['Documentary Video Editing', '10-21 days', 'Interview-driven documentary edits with structured storytelling, b-roll and archival integration.'],
  ['Motion Graphics', '3-7 days', 'Animated titles, lower thirds, logo stings and infographic animation.'],
  ['Color Grading', '1-3 days', 'Shot matching, correction and creative looks to give your footage a consistent finish.'],
  ['Explainer Video Editing', '4-8 days', 'Clear explainers that combine voice-over, animation and visuals to simplify an idea.'],
].map(([title, deliveryTime, description], i) => ({
  title, description, deliveryTime, displayOrder: i,
  deliverables: ['Final edited video (MP4)', 'Revisions as per package'],
  features: ['Cuts and pacing', 'Audio clean-up', 'Colour correction'],
}));

const packages = [
  { name: 'Basic', price: 999, deliveryTime: '2-3 days', revisions: 1, displayOrder: 0,
    features: ['Basic video editing', 'Simple transitions', 'Basic colour correction', 'Background music', 'One revision'] },
  { name: 'Standard', price: 2499, deliveryTime: '4-6 days', revisions: 2, isPopular: true, displayOrder: 1,
    features: ['Professional video editing', 'Advanced transitions', 'Colour grading', 'Sound design', 'Motion graphics', 'Two revisions'] },
  { name: 'Premium', price: 5999, deliveryTime: '7-10 days', revisions: 3, displayOrder: 2,
    features: ['Cinematic video editing', 'Advanced motion graphics', 'Professional colour grading', 'Sound design', 'Advanced visual effects', 'Multiple deliverables', 'Three revisions'] },
];

// isActive:false so the editor only shows tools they genuinely use
const software = ['Adobe Premiere Pro', 'Adobe After Effects', 'DaVinci Resolve', 'Adobe Photoshop', 'Adobe Audition', 'CapCut', 'Final Cut Pro']
  .map((name, i) => ({ name, proficiency: 70, isActive: false, displayOrder: i }));

const skills = ['Video Editing', 'Color Grading', 'Motion Graphics', 'Sound Design', 'Visual Storytelling', 'Cinematic Editing', 'Video Transitions', 'Social Media Editing']
  .map((name) => ({ name, level: 70 }));

async function seedIfEmpty(Model, docs, label) {
  if (await Model.estimatedDocumentCount()) return console.log(`- ${label}: already has data, skipped`);
  await Model.create(docs);
  console.log(`+ ${label}: ${Array.isArray(docs) ? docs.length : 1} created`);
}

async function main() {
  await connectDB();

  const { email, password, name } = env.seed;
  if (!email || !password) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env first');
  if (password.length < 10) throw new Error('SEED_ADMIN_PASSWORD must be at least 10 characters');
  if (await Admin.exists({ email: email.toLowerCase() })) console.log(`- Admin ${email}: already exists, skipped`);
  else { await Admin.create({ name, email, password }); console.log(`+ Admin created: ${email}`); }

  await seedIfEmpty(Service, services, 'Services');
  await seedIfEmpty(PricingPackage, packages, 'Pricing packages');
  await seedIfEmpty(Software, software, 'Software (inactive until you enable the ones you use)');
  await seedIfEmpty(Profile, {
    name: 'Your Name', title: 'Freelance Video Editor',
    headline: 'Replace this with a one-line introduction.',
    about: 'Placeholder: write about yourself from Admin > Profile.',
    philosophy: 'Placeholder: describe your editing philosophy.',
    creativeApproach: 'Placeholder: describe your creative approach.',
    skills,
  }, 'Profile');
  await seedIfEmpty(Setting, {}, 'Settings');

  console.log('\nSeed complete. Log in at /admin/login');
  await mongoose.disconnect();
}

main().catch(async (e) => { console.error('Seed failed:', e.message); await mongoose.disconnect(); process.exit(1); });
