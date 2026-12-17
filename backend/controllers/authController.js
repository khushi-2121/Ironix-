const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Employer = require('../models/Employer');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

const formatUserPayload = async (user) => {
  const base = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    isActive: user.isActive,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
  };

  if (user.role === 'candidate') {
    const profile = await Candidate.findOne({ user: user._id });
    return { ...base, profile };
  }
  if (user.role === 'employer') {
    const profile = await Employer.findOne({ user: user._id });
    return { ...base, profile };
  }
  return base;
};

exports.register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'candidate',
    phone = '',
    companyName,
    industry,
    headline,
  } = req.body;

  if (!['candidate', 'employer'].includes(role)) {
    throw new ApiError(400, 'Public registration supports candidate or employer accounts only.');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    lastLogin: new Date(),
  });

  if (role === 'candidate') {
    await Candidate.create({
      user: user._id,
      headline: headline || 'Technology Professional',
    });
  } else if (role === 'employer') {
    await Employer.create({
      user: user._id,
      companyName: companyName || `${name} Enterprise`,
      industry: industry || 'Information Technology',
      contactPerson: name,
      phone,
    });
  }

  const token = signToken(user);
  const userPayload = await formatUserPayload(user);

  res.status(201).json({
    success: true,
    message: 'Registration completed successfully.',
    token,
    user: userPayload,
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated. Contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  const userPayload = await formatUserPayload(user);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: userPayload,
  });
});

exports.logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Signed out successfully.',
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  const userPayload = await formatUserPayload(req.user);
  res.json({
    success: true,
    user: userPayload,
  });
});

exports.updateAccountSettings = asyncHandler(async (req, res) => {
  const { name, phone, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;

  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, 'Current password is required to set a new password.');
    }
    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      throw new ApiError(401, 'Current password is incorrect.');
    }
    user.password = newPassword;
  }

  await user.save();
  const userPayload = await formatUserPayload(user);

  res.json({
    success: true,
    message: 'Account settings updated successfully.',
    user: userPayload,
  });
});
