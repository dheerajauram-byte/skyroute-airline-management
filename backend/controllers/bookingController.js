const { pool } = require('../config/db');
const { generatePNR, generateTransactionRef } = require('../utils/helpers');

async function getPassengerId(connOrPool, userId) {
  const [rows] = await connOrPool.query('SELECT passenger_id FROM passengers WHERE user_id = ?', [userId]);
  return rows.length ? rows[0].passenger_id : null;
}

async function generateUniquePNR(conn) {
  for (let i = 0; i < 10; i += 1) {
    const candidate = generatePNR();
    const [exists] = await conn.query('SELECT booking_id FROM bookings WHERE pnr = ?', [candidate]);
    if (!exists.length) return candidate;
  }
  throw new Error('Unable to generate unique PNR. Please retry.');
}

async function calculatePromoDiscount(conn, promoCode, subtotal, lockRow = false) {
  if (!promoCode || !promoCode.trim()) {
    return { offer: null, discount: 0 };
  }
  const sql = `
    SELECT * FROM promotional_offers
    WHERE UPPER(promo_code) = UPPER(?)
      AND is_active = TRUE
      AND NOW() BETWEEN valid_from AND valid_until
      AND used_count < usage_limit
    ${lockRow ? 'FOR UPDATE' : ''}
  `;
  const [rows] = await conn.query(sql, [promoCode.trim()]);
  if (!rows.length) {
    return { offer: null, discount: 0, error: 'Promo code is invalid or expired.' };
  }
  const offer = rows[0];
  if (subtotal < Number(offer.min_booking_amount)) {
    return {
      offer: null,
      discount: 0,
      error: `Minimum booking amount of INR ${offer.min_booking_amount} required for ${offer.promo_code}.`
    };
  }
  let discount =
    offer.discount_type === 'percentage'
      ? Math.round((subtotal * (Number(offer.discount_value) / 100)) * 100) / 100
      : Number(offer.discount_value);

  if (offer.max_discount !== null && discount > Number(offer.max_discount)) {
    discount = Number(offer.max_discount);
  }
  discount = Math.min(discount, subtotal);
  return { offer, discount };
}

async function previewFare(req, res, next) {
  try {
    const { flight_id, inventory_ids = [], return_flight_id, return_inventory_ids = [], promo_code } = req.body;
    if (!Array.isArray(inventory_ids) || !inventory_ids.length) {
      return res.status(400).json({ success: false, message: 'Select at least one seat to calculate fare.' });
    }

    const placeholders = inventory_ids.map(() => '?').join(',');
    const [outSeats] = await pool.query(
      `SELECT fsi.inventory_id, fsi.seat_price, fsi.status, s.seat_number, fsi.cabin_class
       FROM flight_seat_inventory fsi
       INNER JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id
       WHERE fsi.flight_id = ? AND fsi.inventory_id IN (${placeholders})`,
      [Number(flight_id), ...inventory_ids.map(Number)]
    );

    if (outSeats.length !== inventory_ids.length) {
      return res.status(400).json({ success: false, message: 'Some selected seats do not belong to this flight.' });
    }

    let retSeats = [];
    if (return_flight_id && Array.isArray(return_inventory_ids) && return_inventory_ids.length) {
      const retPh = return_inventory_ids.map(() => '?').join(',');
      const [rRows] = await pool.query(
        `SELECT fsi.inventory_id, fsi.seat_price, fsi.status, s.seat_number, fsi.cabin_class
         FROM flight_seat_inventory fsi
         INNER JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id
         WHERE fsi.flight_id = ? AND fsi.inventory_id IN (${retPh})`,
        [Number(return_flight_id), ...return_inventory_ids.map(Number)]
      );
      retSeats = rRows;
    }

    const subtotal =
      outSeats.reduce((s, r) => s + Number(r.seat_price), 0) +
      retSeats.reduce((s, r) => s + Number(r.seat_price), 0);

    const promoResult = await calculatePromoDiscount(pool, promo_code, subtotal, false);
    if (promo_code && promoResult.error) {
      return res.status(400).json({ success: false, message: promoResult.error });
    }

    const tax = Math.round((subtotal - promoResult.discount) * 0.12 * 100) / 100;
    const total = Math.round((subtotal - promoResult.discount + tax) * 100) / 100;

    return res.json({
      success: true,
      data: {
        subtotal: Math.round(subtotal * 100) / 100,
        discount: promoResult.discount,
        tax,
        total,
        promo_applied: promoResult.offer ? promoResult.offer.promo_code : null
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function createSingleLegBooking(conn, {
  passengerId,
  flightId,
  linkedBookingId,
  tripGroupRef,
  tripType,
  cabinClass,
  inventoryIds,
  passengers,
  promoCode
}) {
  // Check flight existence and lock row
  const [flightRows] = await conn.query(
    'SELECT flight_id, status, departure_time FROM flights WHERE flight_id = ? FOR UPDATE',
    [flightId]
  );
  if (!flightRows.length) {
    const err = new Error('Selected flight not found.');
    err.statusCode = 404;
    throw err;
  }
  if (['Cancelled', 'Departed', 'Landed'].includes(flightRows[0].status)) {
    const err = new Error('Selected flight is no longer open for booking.');
    err.statusCode = 400;
    throw err;
  }

  // Deduplicate check on requested inventory_ids
  const uniqueIds = [...new Set(inventoryIds.map(Number))];
  if (uniqueIds.length !== inventoryIds.length || uniqueIds.length !== passengers.length) {
    const err = new Error('Each passenger must be assigned a distinct selected seat.');
    err.statusCode = 400;
    throw err;
  }

  const placeholders = uniqueIds.map(() => '?').join(',');
  const [invRows] = await conn.query(
    `SELECT fsi.inventory_id, fsi.flight_id, fsi.cabin_class, fsi.seat_price, fsi.status, s.seat_number
     FROM flight_seat_inventory fsi
     INNER JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id
     WHERE fsi.flight_id = ? AND fsi.inventory_id IN (${placeholders})
     FOR UPDATE`,
    [flightId, ...uniqueIds]
  );

  if (invRows.length !== uniqueIds.length) {
    const err = new Error('Invalid seat selection for the chosen flight.');
    err.statusCode = 400;
    throw err;
  }

  const unavailable = invRows.filter((r) => r.status !== 'available');
  if (unavailable.length > 0) {
    const err = new Error(
      `Seat(s) ${unavailable.map((u) => u.seat_number).join(', ')} are already reserved or unavailable.`
    );
    err.statusCode = 409;
    throw err;
  }

  const invById = new Map(invRows.map((r) => [r.inventory_id, r]));
  const subtotal = uniqueIds.reduce((sum, id) => sum + Number(invById.get(id).seat_price), 0);

  const promoRes = await calculatePromoDiscount(conn, promoCode, subtotal, true);
  if (promoCode && promoRes.error) {
    const err = new Error(promoRes.error);
    err.statusCode = 400;
    throw err;
  }

  const discount = promoRes.discount;
  const tax = Math.round((subtotal - discount) * 0.12 * 100) / 100;
  const total = Math.round((subtotal - discount + tax) * 100) / 100;
  const pnr = await generateUniquePNR(conn);

  const [bookRes] = await conn.query(
    `INSERT INTO bookings
     (pnr, trip_group_ref, passenger_id, flight_id, linked_booking_id, trip_type, cabin_class,
      num_passengers, subtotal_amount, discount_amount, tax_amount, total_amount, booking_status, payment_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Pending')`,
    [
      pnr,
      tripGroupRef,
      passengerId,
      flightId,
      linkedBookingId || null,
      tripType,
      cabinClass,
      passengers.length,
      subtotal,
      discount,
      tax,
      total
    ]
  );

  const bookingId = bookRes.insertId;

  if (promoRes.offer && discount > 0) {
    await conn.query(
      'INSERT INTO booking_offers (booking_id, offer_id, discount_applied) VALUES (?, ?, ?)',
      [bookingId, promoRes.offer.offer_id, discount]
    );
    await conn.query('UPDATE promotional_offers SET used_count = used_count + 1 WHERE offer_id = ?', [
      promoRes.offer.offer_id
    ]);
  }

  for (let i = 0; i < passengers.length; i += 1) {
    const pax = passengers[i];
    const seatInv = invById.get(uniqueIds[i]);

    const [bpRes] = await conn.query(
      `INSERT INTO booking_passengers (booking_id, full_name, age, gender, id_type, id_number, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        bookingId,
        pax.full_name.trim(),
        Number(pax.age),
        pax.gender,
        pax.id_type || 'Passport',
        pax.id_number.trim(),
        i === 0
      ]
    );

    await conn.query(
      `INSERT INTO booking_seats
       (booking_id, flight_id, inventory_id, booking_passenger_id, seat_number, cabin_class, seat_fare, active_lock)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        bookingId,
        flightId,
        seatInv.inventory_id,
        bpRes.insertId,
        seatInv.seat_number,
        seatInv.cabin_class,
        seatInv.seat_price
      ]
    );

    await conn.query("UPDATE flight_seat_inventory SET status = 'reserved' WHERE inventory_id = ?", [
      seatInv.inventory_id
    ]);
  }

  return { booking_id: bookingId, pnr, total_amount: total, subtotal_amount: subtotal, discount_amount: discount, tax_amount: tax };
}

async function createBooking(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const passengerId = await getPassengerId(conn, req.user.user_id);
    if (!passengerId) {
      return res.status(403).json({ success: false, message: 'Only passenger profiles can create bookings.' });
    }

    const {
      flight_id,
      return_flight_id,
      trip_type = 'one_way',
      cabin_class = 'economy',
      inventory_ids,
      return_inventory_ids = [],
      passengers,
      promo_code = ''
    } = req.body;

    if (trip_type === 'round_trip' && (!return_flight_id || return_inventory_ids.length !== passengers.length)) {
      return res.status(400).json({
        success: false,
        message: 'Round-trip bookings require a return flight and return seats for every passenger.'
      });
    }

    await conn.beginTransaction();

    const tripGroupRef = trip_type === 'round_trip' ? generateTransactionRef('TRP').slice(0, 16) : null;

    const outbound = await createSingleLegBooking(conn, {
      passengerId,
      flightId: Number(flight_id),
      linkedBookingId: null,
      tripGroupRef,
      tripType: trip_type,
      cabinClass: cabin_class,
      inventoryIds: inventory_ids,
      passengers,
      promoCode: promo_code
    });

    let inbound = null;
    if (trip_type === 'round_trip' && return_flight_id) {
      inbound = await createSingleLegBooking(conn, {
        passengerId,
        flightId: Number(return_flight_id),
        linkedBookingId: outbound.booking_id,
        tripGroupRef,
        tripType: trip_type,
        cabinClass: cabin_class,
        inventoryIds: return_inventory_ids,
        passengers,
        promoCode: '' // apply promo once on outbound leg
      });
    }

    await conn.commit();

    return res.status(201).json({
      success: true,
      message: 'Reservation created. Proceed to payment to confirm your booking.',
      data: {
        outbound,
        inbound,
        trip_group_ref: tripGroupRef,
        combined_total: Number(outbound.total_amount) + (inbound ? Number(inbound.total_amount) : 0)
      }
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function getMyBookings(req, res, next) {
  try {
    const passengerId = await getPassengerId(pool, req.user.user_id);
    if (!passengerId) {
      return res.status(404).json({ success: false, message: 'Passenger profile not found.' });
    }

    const [rows] = await pool.query(
      `SELECT * FROM passenger_booking_history_view
       WHERE passenger_id = ?
       ORDER BY booking_date DESC`,
      [passengerId]
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function getBookingDetails(req, res, next) {
  try {
    const bookingId = Number(req.params.id);
    const [bookings] = await pool.query(
      `SELECT v.*, p.phone AS account_phone, p.frequent_flyer_no,
              al.contact_email AS airline_email, al.contact_phone AS airline_phone
       FROM passenger_booking_history_view v
       INNER JOIN passengers p ON v.passenger_id = p.passenger_id
       INNER JOIN flights f ON v.flight_id = f.flight_id
       INNER JOIN airlines al ON f.airline_id = al.airline_id
       WHERE v.booking_id = ?`,
      [bookingId]
    );

    if (!bookings.length) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const booking = bookings[0];
    if (req.user.role !== 'admin' && booking.user_id !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this booking.' });
    }

    const [passengers] = await pool.query(
      `SELECT bp.*, bs.seat_number, bs.cabin_class, bs.seat_fare, bs.active_lock
       FROM booking_passengers bp
       LEFT JOIN booking_seats bs ON bp.booking_passenger_id = bs.booking_passenger_id
       WHERE bp.booking_id = ?
       ORDER BY bp.is_primary DESC, bp.booking_passenger_id ASC`,
      [bookingId]
    );

    const [payments] = await pool.query(
      'SELECT * FROM payments WHERE booking_id = ? ORDER BY payment_date DESC',
      [bookingId]
    );

    const [cancellationRows] = await pool.query(
      `SELECT c.*, rf.refund_id, rf.refund_amount, rf.refund_status, rf.refund_transaction_ref, rf.refund_date
       FROM cancellations c
       LEFT JOIN refunds rf ON c.cancellation_id = rf.cancellation_id
       WHERE c.booking_id = ?`,
      [bookingId]
    );

    const [policies] = await pool.query(
      'SELECT * FROM cancellation_policies WHERE is_active = TRUE ORDER BY min_hours_before_departure DESC'
    );

    let linkedBooking = null;
    if (booking.trip_group_ref) {
      const [sib] = await pool.query(
        'SELECT booking_id, pnr, flight_number, source_code, destination_code, departure_time, booking_status, total_amount FROM passenger_booking_history_view WHERE trip_group_ref = ? AND booking_id <> ?',
        [booking.trip_group_ref, bookingId]
      );
      if (sib.length) linkedBooking = sib[0];
    }

    // Safe QR reference payload (contains no PII or secrets)
    const qrPayload = JSON.stringify({
      ref: 'SKYROUTE-ETICKET',
      pnr: booking.pnr,
      booking_id: booking.booking_id,
      flight: booking.flight_number,
      route: `${booking.source_code}-${booking.destination_code}`
    });

    return res.json({
      success: true,
      data: {
        booking,
        passengers,
        payments,
        cancellation: cancellationRows[0] || null,
        cancellation_policies: policies,
        linked_booking: linkedBooking,
        qr_reference: qrPayload
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelBooking(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const bookingId = Number(req.params.id);
    const { reason } = req.body;

    const [bRows] = await conn.query(
      `SELECT b.booking_id, b.passenger_id, p.user_id
       FROM bookings b
       INNER JOIN passengers p ON b.passenger_id = p.passenger_id
       WHERE b.booking_id = ?`,
      [bookingId]
    );

    if (!bRows.length) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    if (req.user.role !== 'admin' && bRows[0].user_id !== req.user.user_id) {
      return res.status(403).json({ success: false, message: 'You cannot cancel another passenger booking.' });
    }

    const refundTxRef = generateTransactionRef('RFD');
    await conn.query(
      'CALL sp_cancel_booking(?, ?, ?, ?, @out_refund_amt, @out_cancel_fee)',
      [bookingId, req.user.user_id, reason.trim(), refundTxRef]
    );

    const [outParams] = await conn.query(
      'SELECT @out_refund_amt AS refund_amount, @out_cancel_fee AS cancellation_fee'
    );

    return res.json({
      success: true,
      message: 'Booking cancelled and seat inventory released.',
      data: {
        booking_id: bookingId,
        refund_amount: Number(outParams[0].refund_amount || 0),
        cancellation_fee: Number(outParams[0].cancellation_fee || 0),
        refund_transaction_ref: refundTxRef
      }
    });
  } catch (err) {
    return next(err);
  } finally {
    conn.release();
  }
}

module.exports = {
  previewFare,
  createBooking,
  getMyBookings,
  getBookingDetails,
  cancelBooking
};
