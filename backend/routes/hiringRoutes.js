const express = require('express');
const { body } = require('express-validator');
const hiringController = require('../controllers/hiringController');
const { optionalAuth } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  [
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('contactPerson').trim().notEmpty().withMessage('Contact person is required'),
    body('businessEmail').isEmail().withMessage('Valid business email is required'),
    body('phoneNumber').trim().notEmpty().withMessage('Phone number is required'),
    body('jobPosition').trim().notEmpty().withMessage('Job position is required'),
    body('requiredSkills').trim().notEmpty().withMessage('Required skills are required'),
    body('numberOfResources')
      .isInt({ min: 1, max: 500 })
      .withMessage('Number of resources must be between 1 and 500'),
    body('projectDescription').trim().notEmpty().withMessage('Project description is required'),
  ],
  validateRequest,
  hiringController.submitHiringRequest
);

module.exports = router;
