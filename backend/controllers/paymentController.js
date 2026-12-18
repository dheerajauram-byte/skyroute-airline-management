const { pool } = require('../config/db');
const { generateTransactionRef, maskAccountInfo } = require('../utils/helpers');

async function processPayment(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      booking_id,
      linked_booking_id,
      payment_method,
      account_reference = '',
      simulate_outcome = 'success'
    } = req.body;

    const bookingIds = [Number(booking_id)];
    if (linked_booking_id) bookingIds.push(Number(linked_booking_id));

    await conn.beginTransaction();

    const placeholders = bookingIds.map(() => '?').join(',');
    const [bookings] = await conn.query(
      `SELECT b.booking_id, b.pnr, b.total_amount, b.booking_status, b.payment_status, p.user_id
       FROM bookings b
       INNER JOIN passengers p ON b.passenger_id = p.passenger_id
       WHERE b.booking_id IN (${placeholders})
       FOR UPDATE`,
      bookingIds
    );

    if (bookings.length !== bookingIds.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'One or more bookings not found.' });
    }

    for (const bk of bookings) {
      if (req.user.role !== 'admin' && bk.user_id !== req.user.user_id) {
        await conn.rollback();
        return res.status(403).json({ success: false, message: 'Unauthorized payment attempt.' });
      }
      if (bk.booking_status === 'Cancelled') {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `Booking ${bk.pnr} is already cancelled.` });
      }
      if (bk.payment_status === 'Successful') {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `Booking ${bk.pnr} is already paid.` });
      }
    }

    const isSuccess = simulate_outcome !== 'fail';
    const paymentStatus = isSuccess ? 'Successful' : 'Failed';
    const bookingStatus = isSuccess ? 'Confirmed' : 'Pending';
    const maskedInfo = maskAccountInfo(payment_method, account_reference);
    const gatewayMsg = isSuccess
      ? `Approved by Simulated ${payment_method} Gateway`
      : `Simulated ${payment_method} Declined by Issuing Bank`;

    const paymentRecords = [];
    for (const bk of bookings) {
      const txRef = generateTransactionRef('TXN');
      const [payRes] = await conn.query(
        `INSERT INTO payments
         (booking_id, transaction_ref, amount, payment_method, payment_status, masked_account_info, gateway_response)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [bk.booking_id, txRef, bk.total_amount, payment_method, paymentStatus, maskedInfo, gatewayMsg]
      );

      await conn.query(
        'UPDATE bookings SET payment_status = ?, booking_status = ? WHERE booking_id = ?',
        [paymentStatus, bookingStatus, bk.booking_id]
      );

      await conn.query(
        'INSERT INTO notifications (user_id, booking_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
        [
          bk.user_id,
          bk.booking_id,
          isSuccess ? `Booking Confirmed - PNR ${bk.pnr}` : `Payment Failed - PNR ${bk.pnr}`,
          isSuccess
            ? `Payment ${txRef} of INR ${bk.total_amount} succeeded. Your electronic ticket is ready.`
            : `Payment ${txRef} failed (${gatewayMsg}). Please retry payment to retain your seats.`,
          'payment'
        ]
      );

      paymentRecords.push({
        payment_id: payRes.insertId,
        booking_id: bk.booking_id,
        pnr: bk.pnr,
        transaction_ref: txRef,
        amount: bk.total_amount,
        payment_status: paymentStatus
      });
    }

    await conn.commit();

    if (!isSuccess) {
      return res.status(402).json({
        success: false,
        message: 'Simulated payment failed. Booking remains Pending; please retry payment.',
        data: { payments: paymentRecords }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Payment processed and booking confirmed!',
      data: { payments: paymentRecords }
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function getMyPayments(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT py.*, b.pnr, b.booking_status, f.flight_number,
              src.iata_code AS source_code, dst.iata_code AS destination_code
       FROM payments py
       INNER JOIN bookings b ON py.booking_id = b.booking_id
       INNER JOIN passengers p ON b.passenger_id = p.passenger_id
       INNER JOIN flights f ON b.flight_id = f.flight_id
       INNER JOIN routes r ON f.route_id = r.route_id
       INNER JOIN airports src ON r.source_airport_id = src.airport_id
       INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
       WHERE p.user_id = ?
       ORDER BY py.payment_date DESC`,
      [req.user.user_id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  processPayment,
  getMyPayments
};
