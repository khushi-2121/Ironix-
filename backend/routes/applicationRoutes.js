const express = require('express');
const { body } = require('express-validator');
const applicationController = require('../controllers/applicationController');
const { protect, optionalAuth, authorizeRoles } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');
const validateRequest = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  uploadResume.single('resume'),
  [
    body('jobId').notEmpty().withMessage('Job ID is required'),
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
  ],
  validateRequest,
  applicationController.applyToJob
);

router.get(
  '/my',
  protect,
  authorizeRoles('candidate', 'admin'),
  applicationController.getMyApplications
);

router.get(
  '/',
  protect,
  authorizeRoles('admin'),
  applicationController.getApplications
);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('admin'),
  [
    body('status')
      .optional()
      .isIn(['Pending', 'Reviewing', 'Shortlisted', 'Interview', 'Offered', 'Rejected'])
      .withMessage('Invalid application status'),
  ],
  validateRequest,
  applicationController.updateApplicationStatus
);

module.exports = router;
