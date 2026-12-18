const express = require('express');
const flightController = require('../controllers/flightController');

const router = express.Router();

router.get('/airports', flightController.getPublicAirports);
router.get('/airlines', flightController.getPublicAirlines);
router.get('/offers', flightController.getActiveOffers);
router.get('/featured', flightController.getFeaturedFlights);
router.get('/search', flightController.searchFlights);
router.get('/:id', flightController.getFlightDetails);
router.get('/:id/seats', flightController.getFlightSeatMap);

module.exports = router;
