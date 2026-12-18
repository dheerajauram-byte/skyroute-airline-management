const express = require('express');
const bookingController = require('../controllers/bookingController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/errorHandler');
const { createBookingValidator, cancelBookingValidator } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

router.post('/preview-fare', bookingController.previewFare);
router.post('/', createBookingValidator, validateRequest, bookingController.createBooking);
router.get('/my', bookingController.getMyBookings);
router.get('/:id', bookingController.getBookingDetails);
router.post('/:id/cancel', cancelBookingValidator, validateRequest, bookingController.cancelBooking);

module.exports = router;
