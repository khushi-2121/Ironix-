const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Employer = require('../models/Employer');
const Job = require('../models/Job');
const Application = require('../models/Application');
const ContactInquiry = require('../models/ContactInquiry');
const HiringRequest = require('../models/HiringRequest');
const StaffingRequirement = require('../models/StaffingRequirement');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalCandidates,
    totalEmployers,
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    totalInquiries,
    totalHiringRequests,
    totalStaffingRequirements,
    recentApplications,
    recentHiringRequests,
    recentStaffingRequirements,
    recentInquiries,
    jobsByCategory,
    applicationsByStatus,
  ] = await Promise.all([
    Candidate.countDocuments(),
    Employer.countDocuments(),
    Job.countDocuments(),
    Job.countDocuments({ status: 'Active' }),
    Application.countDocuments(),
    Application.countDocuments({ status: 'Pending' }),
    ContactInquiry.countDocuments(),
    HiringRequest.countDocuments(),
    StaffingRequirement.countDocuments(),
    Application.find().populate('job', 'title company').sort({ createdAt: -1 }).limit(5),
    HiringRequest.find().sort({ createdAt: -1 }).limit(5),
    StaffingRequirement.find().sort({ createdAt: -1 }).limit(5),
    ContactInquiry.find().sort({ createdAt: -1 }).limit(5),
    Job.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const recentActivities = [
    ...recentApplications.map((a) => ({
      id: `app-${a._id}`,
      type: 'Application',
      title: `${a.fullName} applied for ${a.job?.title || 'IT Role'}`,
      status: a.status,
      createdAt: a.createdAt,
    })),
    ...recentStaffingRequirements.map((r) => ({
      id: `req-${r._id}`,
      type: 'Staffing Requirement',
      title: `${r.company} requested ${r.numberOfOpenings}x ${r.jobTitle} (${r.referenceCode})`,
      status: r.status,
      createdAt: r.createdAt,
    })),
    ...recentHiringRequests.map((h) => ({
      id: `hire-${h._id}`,
      type: 'Hiring Request',
      title: `${h.companyName} requested ${h.numberOfResources}x ${h.jobPosition}`,
      status: h.status,
      createdAt: h.createdAt,
    })),
    ...recentInquiries.map((c) => ({
      id: `inq-${c._id}`,
      type: 'Contact Inquiry',
      title: `${c.name}: ${c.subject}`,
      status: c.status,
      createdAt: c.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  res.json({
    success: true,
    stats: {
      totalCandidates,
      totalEmployers,
      totalJobs,
      activeJobs,
      totalApplications,
      pendingApplications,
      totalInquiries,
      totalHiringRequests: totalHiringRequests + totalStaffingRequirements,
      totalStaffingRequirements,
    },
    charts: {
      jobsByCategory: jobsByCategory.map((item) => ({
        name: item._id || 'General IT',
        jobs: item.count,
      })),
      applicationsByStatus: applicationsByStatus.map((item) => ({
        name: item._id || 'Pending',
        count: item.count,
      })),
    },
    recentActivities,
  });
});

exports.getAllCandidates = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const candidates = await Candidate.find()
    .populate('user', 'name email phone isActive createdAt')
    .sort({ createdAt: -1 });

  const filtered = search.trim()
    ? candidates.filter((c) => {
        const q = search.toLowerCase();
        return (
          c.user?.name?.toLowerCase().includes(q) ||
          c.user?.email?.toLowerCase().includes(q) ||
          c.headline?.toLowerCase().includes(q) ||
          c.skills?.some((s) => s.toLowerCase().includes(q))
        );
      })
    : candidates;

  res.json({ success: true, candidates: filtered });
});

exports.getAllEmployers = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const employers = await Employer.find()
    .populate('user', 'name email phone isActive createdAt')
    .sort({ createdAt: -1 });

  const filtered = search.trim()
    ? employers.filter((e) => {
        const q = search.toLowerCase();
        return (
          e.companyName?.toLowerCase().includes(q) ||
          e.industry?.toLowerCase().includes(q) ||
          e.user?.email?.toLowerCase().includes(q)
        );
      })
    : employers;

  res.json({ success: true, employers: filtered });
});

exports.getAllInquiries = asyncHandler(async (_req, res) => {
  const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
  res.json({ success: true, inquiries });
});

exports.updateInquiryStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const inquiry = await ContactInquiry.findByIdAndUpdate(
    req.params.id,
    { ...(status ? { status } : {}), ...(adminNotes !== undefined ? { adminNotes } : {}) },
    { new: true, runValidators: true }
  );
  if (!inquiry) throw new ApiError(404, 'Contact inquiry not found.');
  res.json({ success: true, message: 'Inquiry updated.', inquiry });
});

exports.getAllHiringRequests = asyncHandler(async (_req, res) => {
  const hiringRequests = await HiringRequest.find().sort({ createdAt: -1 });
  res.json({ success: true, hiringRequests });
});

exports.updateHiringRequestStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const hiringRequest = await HiringRequest.findByIdAndUpdate(
    req.params.id,
    { ...(status ? { status } : {}), ...(adminNotes !== undefined ? { adminNotes } : {}) },
    { new: true, runValidators: true }
  );
  if (!hiringRequest) throw new ApiError(404, 'Hiring request not found.');
  res.json({ success: true, message: 'Hiring request updated.', hiringRequest });
});

exports.getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ success: true, users });
});

exports.updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive, role } = req.body;
  if (String(req.params.id) === String(req.user._id) && isActive === false) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { ...(isActive !== undefined ? { isActive } : {}), ...(role ? { role } : {}) },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) throw new ApiError(404, 'User not found.');
  res.json({ success: true, message: 'User updated.', user });
});
