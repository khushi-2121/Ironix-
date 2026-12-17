const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'IT Professional',
    },
    location: {
      type: String,
      trim: true,
      default: 'United States (Remote)',
      index: true,
    },
    experienceYears: {
      type: Number,
      min: 0,
      max: 60,
      default: 0,
    },
    currentTitle: {
      type: String,
      trim: true,
      default: '',
    },
    targetRole: {
      type: String,
      trim: true,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    resumeUrl: {
      type: String,
      default: '',
    },
    resumeOriginalName: {
      type: String,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    availability: {
      type: String,
      enum: ['Immediate', '2 Weeks', '1 Month', 'Flexible'],
      default: 'Immediate',
    },
    workAuthorization: {
      type: String,
      enum: ['US Citizen', 'Green Card', 'H-1B', 'OPT/CPT', 'TN Visa', 'Other'],
      default: 'US Citizen',
    },
    expectedSalary: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Candidate', candidateSchema);
