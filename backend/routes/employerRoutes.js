const express = require('express');
const { body } = require('express-validator');
const employerController = require('../controllers/employerController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

router.use(protect, authorizeRoles('employer', 'admin'));

router.get('/profile', employerController.getEmployerProfile);
router.put('/profile', employerController.updateEmployerProfile);
router.get('/hiring-requests', employerController.getMyHiringRequests);
router.post(
  '/hiring-requests',
  [
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('contactPerson').trim().notEmpty().withMessage('Contact person is required'),
    body('businessEmail').isEmail().withMessage('Valid business email is required'),
    body('phoneNumber').trim().notEmpty().withMessage('Phone number is required'),
    body('jobPosition').trim().notEmpty().withMessage('Job position is required'),
    body('requiredSkills').trim().notEmpty().withMessage('Required skills are required'),
    body('projectDescription').trim().notEmpty().withMessage('Project description is required'),
  ],
  validateRequest,
  employerController.createEmployerHiringRequest
);

module.exports = router;
