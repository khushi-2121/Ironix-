const Candidate = require('../models/Candidate');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadResume } = require('../services/uploadService');

exports.getCandidateProfile = asyncHandler(async (req, res) => {
  let profile = await Candidate.findOne({ user: req.user._id }).populate(
    'user',
    'name email phone createdAt'
  );
  if (!profile) {
    profile = await Candidate.create({ user: req.user._id });
    profile = await profile.populate('user', 'name email phone createdAt');
  }

  res.json({
    success: true,
    profile,
  });
});

exports.updateCandidateProfile = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    headline,
    location,
    experienceYears,
    currentTitle,
    targetRole,
    skills,
    bio,
    portfolioUrl,
    linkedinUrl,
    availability,
    workAuthorization,
    expectedSalary,
  } = req.body;

  if (name || phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(name ? { name } : {}),
      ...(phone !== undefined ? { phone } : {}),
    });
  }

  const parsedSkills = Array.isArray(skills)
    ? skills.map((s) => String(s).trim()).filter(Boolean)
    : typeof skills === 'string'
    ? skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  const updateFields = {
    ...(headline !== undefined ? { headline } : {}),
    ...(location !== undefined ? { location } : {}),
    ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) } : {}),
    ...(currentTitle !== undefined ? { currentTitle } : {}),
    ...(targetRole !== undefined ? { targetRole } : {}),
    ...(parsedSkills !== undefined ? { skills: parsedSkills } : {}),
    ...(bio !== undefined ? { bio } : {}),
    ...(portfolioUrl !== undefined ? { portfolioUrl } : {}),
    ...(linkedinUrl !== undefined ? { linkedinUrl } : {}),
    ...(availability !== undefined ? { availability } : {}),
    ...(workAuthorization !== undefined ? { workAuthorization } : {}),
    ...(expectedSalary !== undefined ? { expectedSalary } : {}),
  };

  const profile = await Candidate.findOneAndUpdate(
    { user: req.user._id },
    updateFields,
    { new: true, upsert: true, runValidators: true }
  ).populate('user', 'name email phone');

  res.json({
    success: true,
    message: 'Candidate profile updated successfully.',
    profile,
  });
});

exports.uploadCandidateResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a PDF, DOC, or DOCX resume file.');
  }

  const { resumeUrl } = await uploadResume(req.file);
  const profile = await Candidate.findOneAndUpdate(
    { user: req.user._id },
    {
      resumeUrl,
      resumeOriginalName: req.file.originalname,
    },
    { new: true, upsert: true }
  ).populate('user', 'name email phone');

  res.json({
    success: true,
    message: 'Resume uploaded successfully.',
    profile,
  });
});
