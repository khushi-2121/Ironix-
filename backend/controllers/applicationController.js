const Application = require('../models/Application');
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sendNotificationEmail } = require('../services/emailService');
const { uploadResume } = require('../services/uploadService');

exports.applyToJob = asyncHandler(async (req, res) => {
  const { jobId, fullName, email, phone, location, experienceYears, linkedinUrl, coverLetter } =
    req.body;

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'The selected job opportunity no longer exists.');
  }
  if (job.status !== 'Active') {
    throw new ApiError(400, 'This job opportunity is no longer accepting applications.');
  }

  const duplicate = await Application.findOne({
    job: job._id,
    email: email.toLowerCase(),
  });
  if (duplicate) {
    throw new ApiError(409, 'You have already submitted an application for this position.');
  }

  let candidateProfile = null;
  if (req.user && req.user.role === 'candidate') {
    candidateProfile = await Candidate.findOne({ user: req.user._id });
  }

  let resumeUrl = '';
  let resumeOriginalName = '';

  if (req.file) {
    ({ resumeUrl } = await uploadResume(req.file));
    resumeOriginalName = req.file.originalname;
  } else if (candidateProfile && candidateProfile.resumeUrl) {
    resumeUrl = candidateProfile.resumeUrl;
    resumeOriginalName = candidateProfile.resumeOriginalName || 'Profile Resume';
  } else {
    throw new ApiError(400, 'Please upload your resume (PDF, DOC, or DOCX) to apply.');
  }

  const application = await Application.create({
    job: job._id,
    candidateUser: req.user ? req.user._id : undefined,
    candidate: candidateProfile ? candidateProfile._id : undefined,
    fullName,
    email,
    phone,
    location,
    experienceYears: Number(experienceYears) || 0,
    linkedinUrl,
    coverLetter,
    resumeUrl,
    resumeOriginalName,
  });

  await Job.findByIdAndUpdate(job._id, { $inc: { applicationsCount: 1 } });

  await sendNotificationEmail({
    subject: `New Job Application: ${job.title} — ${fullName}`,
    text: `${fullName} (${email}) applied for ${job.title} at ${job.company}.`,
    html: `<h3>New Application Received</h3><p><strong>Position:</strong> ${job.title}</p><p><strong>Candidate:</strong> ${fullName} (${email})</p><p><strong>Phone:</strong> ${phone}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully. Our recruiting team will review your profile.',
    application,
  });
});

exports.getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({
    $or: [{ candidateUser: req.user._id }, { email: req.user.email }],
  })
    .populate('job', 'title company location employmentType salaryLabel status')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    applications,
  });
});

exports.getApplications = asyncHandler(async (req, res) => {
  const { status, jobId } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (jobId) filter.job = jobId;

  const applications = await Application.find(filter)
    .populate('job', 'title company location employmentType')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    applications,
  });
});

exports.updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    { ...(status ? { status } : {}), ...(adminNotes !== undefined ? { adminNotes } : {}) },
    { new: true, runValidators: true }
  ).populate('job', 'title company');

  if (!application) {
    throw new ApiError(404, 'Application record not found.');
  }

  res.json({
    success: true,
    message: 'Application status updated.',
    application,
  });
});
