const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Strictly protected Admin-only routes
router.use(authenticate, authorize('admin'));

router.get('/dashboard', adminController.getDashboardAnalytics);

router.get('/passengers', adminController.listPassengers);
router.patch('/passengers/:userId/status', adminController.togglePassengerStatus);

router.get('/airlines', adminController.listAirlines);
router.post('/airlines', adminController.createAirline);
router.put('/airlines/:id', adminController.updateAirline);
router.delete('/airlines/:id', adminController.deleteAirline);

router.get('/airports', adminController.listAirports);
router.post('/airports', adminController.createAirport);
router.put('/airports/:id', adminController.updateAirport);
router.delete('/airports/:id', adminController.deleteAirport);

router.get('/aircraft', adminController.listAircraft);
router.post('/aircraft', adminController.createAircraft);
router.put('/aircraft/:id', adminController.updateAircraft);

router.get('/routes', adminController.listRoutes);
router.post('/routes', adminController.createRoute);
router.put('/routes/:id', adminController.updateRoute);
router.delete('/routes/:id', adminController.deleteRoute);

router.get('/flights', adminController.listFlights);
router.post('/flights', adminController.createFlight);
router.put('/flights/:id', adminController.updateFlight);

router.patch('/seats/:inventoryId', adminController.manageSeatInventory);

router.get('/bookings', adminController.listBookings);
router.patch('/bookings/:id/status', adminController.updateBookingStatus);

router.get('/payments', adminController.listPayments);

router.get('/cancellations', adminController.listCancellations);
router.put('/cancellation-policies/:id', adminController.updateCancellationPolicy);

router.get('/offers', adminController.listOffers);
router.post('/offers', adminController.createOffer);
router.patch('/offers/:id/toggle', adminController.toggleOffer);

router.get('/reports', adminController.getReports);
router.get('/logs', adminController.getActivityLogs);

module.exports = router;
