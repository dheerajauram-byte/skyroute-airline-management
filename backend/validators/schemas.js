const { body } = require('express-validator');

const registerValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email address.'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
  body('first_name').trim().notEmpty().withMessage('First name is required.'),
  body('last_name').trim().notEmpty().withMessage('Last name is required.'),
  body('phone').trim().isLength({ min: 7, max: 20 }).withMessage('Valid phone number is required.')
];

const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.')
];

const changePasswordValidator = [
  body('current_password').notEmpty().withMessage('Current password is required.'),
  body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long.')
];

const createBookingValidator = [
  body('flight_id').isInt({ min: 1 }).withMessage('Valid outbound flight ID is required.'),
  body('cabin_class').isIn(['economy', 'business', 'first']).withMessage('Invalid cabin class.'),
  body('trip_type').optional().isIn(['one_way', 'round_trip']).withMessage('Invalid trip type.'),
  body('inventory_ids').isArray({ min: 1, max: 9 }).withMessage('Select between 1 and 9 seats.'),
  body('passengers').isArray({ min: 1, max: 9 }).withMessage('Provide passenger details for each seat.'),
  body('passengers.*.full_name').trim().notEmpty().withMessage('Passenger full name is required.'),
  body('passengers.*.age').isInt({ min: 0, max: 120 }).withMessage('Valid passenger age is required.'),
  body('passengers.*.gender').isIn(['Male', 'Female', 'Other']).withMessage('Valid gender is required.'),
  body('passengers.*.id_number').trim().notEmpty().withMessage('Passenger ID/Passport number is required.')
];

const processPaymentValidator = [
  body('booking_id').isInt({ min: 1 }).withMessage('Valid booking ID is required.'),
  body('payment_method')
    .isIn(['UPI', 'Credit Card', 'Debit Card', 'Net Banking'])
    .withMessage('Invalid payment method.'),
  body('simulate_outcome').optional().isIn(['success', 'fail']).withMessage('Invalid simulation outcome.')
];

const cancelBookingValidator = [
  body('reason').trim().isLength({ min: 3, max: 255 }).withMessage('Please provide a cancellation reason.')
];

module.exports = {
  registerValidator,
  loginValidator,
  changePasswordValidator,
  createBookingValidator,
  processPaymentValidator,
  cancelBookingValidator
};
