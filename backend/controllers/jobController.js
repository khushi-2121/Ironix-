const Job = require('../models/Job');
const Employer = require('../models/Employer');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.getJobs = asyncHandler(async (req, res) => {
  const {
    keyword = '',
    location = '',
    employmentType = '',
    experienceLevel = '',
    category = '',
    workMode = '',
    salaryMin,
    salaryMax,
    featured,
    status = 'Active',
    page = 1,
    limit = 9,
  } = req.query;

  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (employmentType) filter.employmentType = employmentType;
  if (experienceLevel) filter.experienceLevel = experienceLevel;
  if (category) filter.category = category;
  if (workMode) filter.workMode = workMode;
  if (featured === 'true') filter.isFeatured = true;

  if (location) {
    filter.location = { $regex: location.trim(), $options: 'i' };
  }

  if (salaryMin) {
    filter.salaryMax = { $gte: Number(salaryMin) };
  }
  if (salaryMax) {
    filter.salaryMin = { ...(filter.salaryMin || {}), $lte: Number(salaryMax) };
  }

  if (keyword.trim()) {
    const regex = new RegExp(keyword.trim(), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { company: regex },
      { category: regex },
      { skills: { $in: [regex] } },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, total, categories] = await Promise.all([
    Job.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Job.countDocuments(filter),
    Job.distinct('category', { status: 'Active' }),
  ]);

  res.json({
    success: true,
    jobs,
    categories,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

exports.getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job opportunity not found.');
  }

  res.json({
    success: true,
    job,
  });
});

exports.createJob = asyncHandler(async (req, res) => {
  const payload = { ...req.body, postedBy: req.user._id };

  if (req.user.role === 'employer') {
    const employer = await Employer.findOne({ user: req.user._id });
    if (employer) {
      payload.employer = employer._id;
      payload.company = payload.company || employer.companyName;
    }
  }

  if (typeof payload.skills === 'string') {
    payload.skills = payload.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof payload.responsibilities === 'string') {
    payload.responsibilities = payload.responsibilities
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof payload.requirements === 'string') {
    payload.requirements = payload.requirements
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const job = await Job.create(payload);

  res.status(201).json({
    success: true,
    message: 'Job opportunity created successfully.',
    job,
  });
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job opportunity not found.');
  }

  if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You are not authorized to modify this job posting.');
  }

  const updates = { ...req.body };
  if (typeof updates.skills === 'string') {
    updates.skills = updates.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const updated = await Job.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Job updated successfully.',
    job: updated,
  });
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job opportunity not found.');
  }

  if (req.user.role !== 'admin' && String(job.postedBy) !== String(req.user._id)) {
    throw new ApiError(403, 'You are not authorized to delete this job posting.');
  }

  await job.deleteOne();

  res.json({
    success: true,
    message: 'Job deleted successfully.',
  });
});
