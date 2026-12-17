const express = require('express');
const candidateController = require('../controllers/candidateController');
const { protect, authorizeRoles } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');

const router = express.Router();

router.use(protect, authorizeRoles('candidate', 'admin'));

router.get('/profile', candidateController.getCandidateProfile);
router.put('/profile', candidateController.updateCandidateProfile);
router.post(
  '/resume',
  uploadResume.single('resume'),
  candidateController.uploadCandidateResume
);

module.exports = router;
