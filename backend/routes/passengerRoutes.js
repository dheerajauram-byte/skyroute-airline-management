const express = require('express');
const passengerController = require('../controllers/passengerController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('passenger', 'admin'));

router.get('/profile', passengerController.getProfile);
router.put('/profile', passengerController.updateProfile);
router.get('/dashboard', passengerController.getDashboard);
router.get('/cancellations', passengerController.getCancellationHistory);
router.get('/notifications', passengerController.getNotifications);
router.patch('/notifications/read-all', passengerController.markAllNotificationsRead);
router.patch('/notifications/:id/read', passengerController.markNotificationRead);

module.exports = router;
