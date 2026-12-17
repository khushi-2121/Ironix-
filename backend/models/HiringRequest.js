const mongoose = require('mongoose');

const hiringRequestSchema = new mongoose.Schema(
  {
    employerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 160,
    },
    contactPerson: {
      type: String,
      required: [true, 'Contact person is required'],
      trim: true,
      maxlength: 120,
    },
    businessEmail: {
      type: String,
      required: [true, 'Business email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid business email'],
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    jobPosition: {
      type: String,
      required: [true, 'Job position is required'],
      trim: true,
      maxlength: 160,
    },
    requiredSkills: {
      type: String,
      required: [true, 'Required skills are required'],
      trim: true,
      maxlength: 1000,
    },
    numberOfResources: {
      type: Number,
      required: true,
      min: [1, 'At least 1 resource is required'],
      max: [500, 'Maximum 500 resources per request'],
      default: 1,
    },
    employmentType: {
      type: String,
      enum: [
        'Contract Staffing',
        'Permanent Staffing',
        'Contract-to-Hire',
        'IT Consulting',
        'Executive Search',
        'Offshore Staffing',
        'RPO',
      ],
      required: true,
      default: 'Contract Staffing',
    },
    projectDescription: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 4000,
    },
    additionalRequirements: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    status: {
      type: String,
      enum: ['New', 'Reviewing', 'Matched', 'Closed'],
      default: 'New',
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HiringRequest', hiringRequestSchema);
