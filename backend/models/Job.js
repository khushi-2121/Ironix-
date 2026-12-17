const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 160,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      default: 'IRONIX TECHNOLOGY Client Partner',
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employer',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      index: true,
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Hybrid',
      index: true,
    },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Contract', 'Contract-to-Hire', 'Part-Time'],
      required: true,
      default: 'Full-Time',
      index: true,
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'],
      required: true,
      default: 'Senior',
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Job category is required'],
      trim: true,
      index: true,
    },
    salaryMin: {
      type: Number,
      min: 0,
      default: 90000,
    },
    salaryMax: {
      type: Number,
      min: 0,
      default: 150000,
    },
    salaryLabel: {
      type: String,
      trim: true,
      default: '$110,000 - $145,000 / yr',
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    requirements: {
      type: [String],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    benefits: {
      type: [String],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Paused', 'Closed'],
      default: 'Active',
      index: true,
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobSchema.index({
  title: 'text',
  description: 'text',
  skills: 'text',
  location: 'text',
  category: 'text',
  company: 'text',
});
jobSchema.index({ status: 1, employmentType: 1, experienceLevel: 1, category: 1 });

module.exports = mongoose.model('Job', jobSchema);
