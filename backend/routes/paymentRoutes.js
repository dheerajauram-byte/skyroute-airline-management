const express = require('express');
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/errorHandler');
const { processPaymentValidator } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

router.post('/process', processPaymentValidator, validateRequest, paymentController.processPayment);
router.get('/my', paymentController.getMyPayments);

module.exports = router;
