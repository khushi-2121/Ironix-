const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const requirementController = require('../controllers/requirementController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

const requirementSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many staffing requirement submissions from this IP. Please wait 15 minutes and try again.',
  },
});

const validateRequirementBody = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Hiring manager name is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Name must be between 2 and 120 characters'),
  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2, max: 160 })
    .withMessage('Company name must be between 2 and 160 characters'),
  body('workEmail')
    .trim()
    .notEmpty()
    .withMessage('Work email is required')
    .isEmail()
    .withMessage('Please provide a valid work email address')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .custom((val) => {
      const digits = val.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        throw new Error('Please provide a valid phone number (10 to 15 digits)');
      }
      return true;
    }),
  body('jobTitle')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ min: 2, max: 160 })
    .withMessage('Job title must be between 2 and 160 characters'),
  body('numberOfOpenings')
    .notEmpty()
    .withMessage('Number of openings is required')
    .isInt({ min: 1, max: 500 })
    .withMessage('Number of openings must be an integer between 1 and 500'),
  body('employmentType')
    .trim()
    .isIn([
      'Contract Staffing',
      'Contract-to-Hire',
      'Permanent / Direct Hire',
      'IT Consulting',
      'Executive Search',
      'Dedicated / Offshore Pod',
      'RPO',
    ])
    .withMessage('Please select a valid employment type'),
  body('requiredSkills')
    .trim()
    .notEmpty()
    .withMessage('Required skills are required')
    .isLength({ min: 2, max: 1000 })
    .withMessage('Required skills must be between 2 and 1000 characters'),
  body('workLocation')
    .trim()
    .notEmpty()
    .withMessage('Work location or time zone is required')
    .isLength({ min: 2, max: 160 })
    .withMessage('Work location or time zone must be between 2 and 160 characters'),
  body('targetStartDate')
    .trim()
    .notEmpty()
    .withMessage('Target start date is required')
    .custom((val) => {
      const parsed = Date.parse(val);
      if (Number.isNaN(parsed)) {
        throw new Error('Please provide a valid target start date');
      }
      return true;
    }),
  body('budgetOrRate')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 160 })
    .withMessage('Budget or rate cannot exceed 160 characters'),
  body('jobDescription')
    .trim()
    .notEmpty()
    .withMessage('Job description is required')
    .isLength({ min: 20, max: 5000 })
    .withMessage('Job description must be between 20 and 5000 characters'),
  body('additionalNotes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 2500 })
    .withMessage('Additional notes cannot exceed 2500 characters'),
];

// Public endpoint for US hiring managers
router.post(
  '/',
  requirementSubmissionLimiter,
  validateRequirementBody,
  validateRequest,
  requirementController.createRequirement
);

// Public duplicate-safe status check & retry using the submission retryToken
router.get(
  '/:referenceCode/status',
  requirementController.getRequirementNotificationStatus
);

router.post(
  '/retry',
  requirementSubmissionLimiter,
  [
    body('referenceCode').trim().notEmpty().withMessage('Reference code is required'),
    body('retryToken').trim().notEmpty().withMessage('Retry token is required'),
  ],
  validateRequest,
  requirementController.retryRequirementByToken
);

// Admin management endpoints
router.get('/', protect, authorizeRoles('admin'), requirementController.getAllRequirements);
router.patch('/:id', protect, authorizeRoles('admin'), requirementController.updateRequirementStatus);
router.post(
  '/:id/retry-notifications',
  protect,
  authorizeRoles('admin'),
  requirementController.retryRequirementNotifications
);

module.exports = router;
