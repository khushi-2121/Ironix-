const Employer = require('../models/Employer');
const HiringRequest = require('../models/HiringRequest');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendNotificationEmail } = require('../services/emailService');

exports.getEmployerProfile = asyncHandler(async (req, res) => {
  let profile = await Employer.findOne({ user: req.user._id }).populate(
    'user',
    'name email phone createdAt'
  );
  if (!profile) {
    profile = await Employer.create({
      user: req.user._id,
      companyName: `${req.user.name} Enterprise`,
      contactPerson: req.user.name,
      phone: req.user.phone || '',
    });
    profile = await profile.populate('user', 'name email phone createdAt');
  }

  res.json({
    success: true,
    profile,
  });
});

exports.updateEmployerProfile = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    companyName,
    industry,
    companySize,
    website,
    headquarters,
    contactPerson,
    description,
  } = req.body;

  if (name || phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(name ? { name } : {}),
      ...(phone !== undefined ? { phone } : {}),
    });
  }

  const profile = await Employer.findOneAndUpdate(
    { user: req.user._id },
    {
      ...(companyName !== undefined ? { companyName } : {}),
      ...(industry !== undefined ? { industry } : {}),
      ...(companySize !== undefined ? { companySize } : {}),
      ...(website !== undefined ? { website } : {}),
      ...(headquarters !== undefined ? { headquarters } : {}),
      ...(contactPerson !== undefined ? { contactPerson } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(description !== undefined ? { description } : {}),
    },
    { new: true, upsert: true, runValidators: true }
  ).populate('user', 'name email phone');

  res.json({
    success: true,
    message: 'Company profile updated successfully.',
    profile,
  });
});

exports.getMyHiringRequests = asyncHandler(async (req, res) => {
  const requests = await HiringRequest.find({
    $or: [{ employerUser: req.user._id }, { businessEmail: req.user.email }],
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    requests,
  });
});

exports.createEmployerHiringRequest = asyncHandler(async (req, res) => {
  const request = await HiringRequest.create({
    ...req.body,
    employerUser: req.user._id,
  });

  await sendNotificationEmail({
    subject: `Employer Staffing Request: ${request.jobPosition} (${request.companyName})`,
    text: `${request.companyName} requested ${request.numberOfResources} ${request.employmentType} resource(s) for ${request.jobPosition}.`,
    html: `<h3>Employer Staffing Requirement</h3><p><strong>Company:</strong> ${request.companyName}</p><p><strong>Position:</strong> ${request.jobPosition}</p><p><strong>Resources:</strong> ${request.numberOfResources}</p><p><strong>Skills:</strong> ${request.requiredSkills}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Staffing requirement submitted successfully.',
    request,
  });
});
