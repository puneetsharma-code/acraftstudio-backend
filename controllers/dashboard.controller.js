import { Enquiry } from '../models/Enquiry.js';
import { Portfolio } from '../models/Portfolio.js';
import { Testimonial } from '../models/Testimonial.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const stats = asyncHandler(async (req, res) => {
  const [totalVideos, publishedVideos, totalEnquiries, newEnquiries, inProgress, completed, totalTestimonials] = await Promise.all([
    Portfolio.countDocuments(),
    Portfolio.countDocuments({ isPublished: true }),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'New' }),
    Enquiry.countDocuments({ status: 'In Progress' }),
    Enquiry.countDocuments({ status: 'Completed' }),
    Testimonial.countDocuments(),
  ]);
  res.json({
    success: true,
    data: {
      // "Projects" = client enquiries that are being worked on or finished
      totalProjects: inProgress + completed,
      totalVideos, publishedVideos, totalEnquiries, newEnquiries,
      inProgressProjects: inProgress, completedProjects: completed, totalTestimonials,
    },
  });
});

export const recentEnquiries = asyncHandler(async (req, res) => {
  const data = await Enquiry.find().sort('-createdAt').limit(5).select('fullName email serviceType status createdAt').lean();
  res.json({ success: true, data });
});
