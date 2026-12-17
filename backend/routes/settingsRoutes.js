const express = require('express');
const settingsController = require('../controllers/settingsController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', settingsController.getSettings);
router.put('/', protect, authorizeRoles('admin'), settingsController.updateSettings);

module.exports = router;
