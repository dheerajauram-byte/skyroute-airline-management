const { pool } = require('../config/db');

async function getPassengerId(userId) {
  const [rows] = await pool.query('SELECT passenger_id FROM passengers WHERE user_id = ?', [userId]);
  return rows.length ? rows[0].passenger_id : null;
}

async function getProfile(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.user_id, u.email, u.role, u.last_login_at, u.created_at,
              p.passenger_id, p.first_name, p.last_name, p.phone, p.date_of_birth,
              p.gender, p.passport_number, p.nationality, p.address, p.city, p.country, p.frequent_flyer_no
       FROM users u
       LEFT JOIN passengers p ON u.user_id = p.user_id
       WHERE u.user_id = ?`,
      [req.user.user_id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Profile not found.' });
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const {
      first_name,
      last_name,
      phone,
      date_of_birth,
      gender,
      passport_number,
      nationality,
      address,
      city,
      country
    } = req.body;

    const passengerId = await getPassengerId(req.user.user_id);
    if (!passengerId) {
      return res.status(404).json({ success: false, message: 'Passenger profile not found.' });
    }

    await pool.query(
      `UPDATE passengers
       SET first_name = COALESCE(?, first_name),
           last_name = COALESCE(?, last_name),
           phone = COALESCE(?, phone),
           date_of_birth = ?,
           gender = ?,
           passport_number = ?,
           nationality = COALESCE(?, nationality),
           address = ?,
           city = ?,
           country = COALESCE(?, country)
       WHERE passenger_id = ?`,
      [
        first_name || null,
        last_name || null,
        phone || null,
        date_of_birth || null,
        gender || null,
        passport_number || null,
        nationality || null,
        address || null,
        city || null,
        country || null,
        passengerId
      ]
    );

    const [updated] = await pool.query('SELECT * FROM passengers WHERE passenger_id = ?', [passengerId]);
    return res.json({ success: true, message: 'Profile updated successfully.', data: updated[0] });
  } catch (err) {
    return next(err);
  }
}

async function getDashboard(req, res, next) {
  try {
    const passengerId = await getPassengerId(req.user.user_id);
    if (!passengerId) {
      return res.status(404).json({ success: false, message: 'Passenger record not found.' });
    }

    const [statsRows] = await pool.query(
      `SELECT
         COUNT(*) AS total_bookings,
         SUM(CASE WHEN booking_status = 'Confirmed' THEN 1 ELSE 0 END) AS upcoming_bookings,
         SUM(CASE WHEN booking_status = 'Completed' THEN 1 ELSE 0 END) AS completed_bookings,
         SUM(CASE WHEN booking_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings,
         COALESCE(SUM(CASE WHEN payment_status = 'Successful' THEN total_amount ELSE 0 END), 0) AS total_spent
       FROM bookings
       WHERE passenger_id = ?`,
      [passengerId]
    );

    const [recentBookings] = await pool.query(
      `SELECT * FROM passenger_booking_history_view
       WHERE passenger_id = ?
       ORDER BY booking_date DESC
       LIMIT 5`,
      [passengerId]
    );

    const [unreadNotifs] = await pool.query(
      'SELECT COUNT(*) AS unread_count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [req.user.user_id]
    );

    return res.json({
      success: true,
      data: {
        stats: statsRows[0],
        unread_notifications: unreadNotifs[0].unread_count,
        recent_bookings: recentBookings
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function getCancellationHistory(req, res, next) {
  try {
    const passengerId = await getPassengerId(req.user.user_id);
    if (!passengerId) return res.status(404).json({ success: false, message: 'Passenger not found.' });

    const [rows] = await pool.query(
      `SELECT c.*, b.pnr, b.total_amount, f.flight_number, f.departure_time,
              src.iata_code AS source_code, src.city AS source_city,
              dst.iata_code AS destination_code, dst.city AS destination_city,
              rf.refund_amount, rf.refund_status, rf.refund_transaction_ref, rf.refund_date
       FROM cancellations c
       INNER JOIN bookings b ON c.booking_id = b.booking_id
       INNER JOIN flights f ON b.flight_id = f.flight_id
       INNER JOIN routes r ON f.route_id = r.route_id
       INNER JOIN airports src ON r.source_airport_id = src.airport_id
       INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
       LEFT JOIN refunds rf ON c.cancellation_id = rf.cancellation_id
       WHERE b.passenger_id = ?
       ORDER BY c.cancellation_date DESC`,
      [passengerId]
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function getNotifications(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
      [req.user.user_id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function markNotificationRead(req, res, next) {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE notification_id = ? AND user_id = ?',
      [Number(req.params.id), req.user.user_id]
    );
    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    return next(err);
  }
}

async function markAllNotificationsRead(req, res, next) {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [req.user.user_id]);
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getDashboard,
  getCancellationHistory,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
};
