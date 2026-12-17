const express = require('express');
const adminController = require('../controllers/adminController');
const notificationController = require('../controllers/notificationController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/stats', adminController.getDashboardStats);
router.get('/notifications/verify', notificationController.verifyIntegrations);
router.post('/notifications/test', notificationController.sendTestNotifications);
router.get('/candidates', adminController.getAllCandidates);
router.get('/employers', adminController.getAllEmployers);
router.get('/inquiries', adminController.getAllInquiries);
router.patch('/inquiries/:id', adminController.updateInquiryStatus);
router.get('/hiring-requests', adminController.getAllHiringRequests);
router.patch('/hiring-requests/:id', adminController.updateHiringRequestStatus);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id', adminController.updateUserStatus);

module.exports = router;
