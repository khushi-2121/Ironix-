const mongoose = require('mongoose');

const notificationChannelSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'sent', 'failed', 'not_configured'],
      default: 'pending',
    },
    recipient: {
      type: String,
      default: '',
    },
    channel: {
      type: String,
      default: '',
    },
    attempts: {
      type: Number,
      default: 0,
    },
    messageId: {
      type: String,
      default: '',
      index: true,
    },
    deliveryState: {
      type: String,
      enum: ['pending', 'accepted', 'sent', 'delivered', 'read', 'failed'],
      default: 'pending',
    },
    templateName: {
      type: String,
      default: '',
    },
    error: {
      type: String,
      default: '',
    },
    lastAttemptAt: {
      type: Date,
    },
    webhookUpdatedAt: {
      type: Date,
    },
  },
  { _id: false }
);

const staffingRequirementSchema = new mongoose.Schema(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Hiring manager name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [160, 'Company name cannot exceed 160 characters'],
    },
    workEmail: {
      type: String,
      required: [true, 'Work email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid work email address'],
      index: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [32, 'Phone number cannot exceed 32 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [160, 'Job title cannot exceed 160 characters'],
    },
    numberOfOpenings: {
      type: Number,
      required: [true, 'Number of openings is required'],
      min: [1, 'At least 1 opening is required'],
      max: [500, 'Maximum 500 openings per requirement'],
    },
    employmentType: {
      type: String,
      enum: [
        'Contract Staffing',
        'Contract-to-Hire',
        'Permanent / Direct Hire',
        'IT Consulting',
        'Executive Search',
        'Dedicated / Offshore Pod',
        'RPO',
      ],
      required: [true, 'Employment type is required'],
      default: 'Contract Staffing',
    },
    requiredSkills: {
      type: String,
      required: [true, 'Required skills are required'],
      trim: true,
      maxlength: [1000, 'Required skills cannot exceed 1000 characters'],
    },
    workLocation: {
      type: String,
      required: [true, 'Work location or time zone is required'],
      trim: true,
      maxlength: [160, 'Work location or time zone cannot exceed 160 characters'],
    },
    targetStartDate: {
      type: String,
      required: [true, 'Target start date is required'],
      trim: true,
      maxlength: [40, 'Target start date cannot exceed 40 characters'],
    },
    budgetOrRate: {
      type: String,
      trim: true,
      maxlength: [160, 'Budget or rate cannot exceed 160 characters'],
      default: '',
    },
    jobDescription: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [5000, 'Job description cannot exceed 5000 characters'],
    },
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: [2500, 'Additional notes cannot exceed 2500 characters'],
      default: '',
    },
    submissionHash: {
      type: String,
      index: true,
    },
    idempotencyKey: {
      type: String,
      sparse: true,
      index: true,
    },
    retryToken: {
      type: String,
      select: false,
    },
    sourceIp: {
      type: String,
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
      maxlength: 2000,
      default: '',
    },
    notifications: {
      email: {
        type: notificationChannelSchema,
        default: () => ({}),
      },
      mobile: {
        type: notificationChannelSchema,
        default: () => ({}),
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StaffingRequirement', staffingRequirementSchema);
