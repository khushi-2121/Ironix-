const express = require('express');
const { body } = require('express-validator');
const jobController = require('../controllers/jobController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validateRequest = require('../middleware/validate');

const router = express.Router();

router.get('/', jobController.getJobs);
router.get('/:id', jobController.getJobById);

router.post(
  '/',
  protect,
  authorizeRoles('admin', 'employer'),
  [
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('description').trim().notEmpty().withMessage('Job description is required'),
  ],
  validateRequest,
  jobController.createJob
);

router.put(
  '/:id',
  protect,
  authorizeRoles('admin', 'employer'),
  jobController.updateJob
);

router.delete(
  '/:id',
  protect,
  authorizeRoles('admin', 'employer'),
  jobController.deleteJob
);

module.exports = router;
