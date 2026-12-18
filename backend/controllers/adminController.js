const { pool } = require('../config/db');

async function logAdminAction(adminUserId, action, entityType, entityId, details, req) {
  try {
    await pool.query(
      `INSERT INTO admin_activity_logs (admin_user_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        adminUserId || null,
        action,
        entityType,
        entityId !== undefined && entityId !== null ? String(entityId) : null,
        details ? JSON.stringify(details) : null,
        req ? req.ip : null
      ]
    );
  } catch (err) {
    console.error('Failed to record admin log:', err.message);
  }
}

// ============================================================================
// 1. DASHBOARD ANALYTICS (Computed 100% from MySQL)
// ============================================================================
async function getDashboardAnalytics(_req, res, next) {
  try {
    const [[paxStats]] = await pool.query('SELECT COUNT(*) AS total_passengers FROM passengers');
    const [[flightStats]] = await pool.query(
      `SELECT
         COUNT(*) AS total_flights,
         SUM(CASE WHEN status IN ('Scheduled', 'Boarding', 'Delayed') THEN 1 ELSE 0 END) AS active_flights
       FROM flights`
    );
    const [[bookingStats]] = await pool.query(
      `SELECT
         COUNT(*) AS total_bookings,
         SUM(CASE WHEN booking_status IN ('Confirmed', 'Completed') THEN 1 ELSE 0 END) AS confirmed_bookings,
         SUM(CASE WHEN booking_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings,
         COALESCE(SUM(CASE WHEN payment_status = 'Successful' THEN total_amount ELSE 0 END), 0) AS total_revenue
       FROM bookings`
    );
    const [[seatStats]] = await pool.query(
      `SELECT
         SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available_seats,
         SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) AS reserved_seats
       FROM flight_seat_inventory`
    );

    const [monthlyTrends] = await pool.query(
      `SELECT
         DATE_FORMAT(booking_date, '%Y-%m') AS month_key,
         DATE_FORMAT(booking_date, '%b %Y') AS month_label,
         COUNT(*) AS bookings,
         SUM(CASE WHEN booking_status IN ('Confirmed', 'Completed') THEN 1 ELSE 0 END) AS confirmed,
         SUM(CASE WHEN booking_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled,
         COALESCE(SUM(CASE WHEN payment_status = 'Successful' THEN total_amount ELSE 0 END), 0) AS revenue
       FROM bookings
       GROUP BY DATE_FORMAT(booking_date, '%Y-%m'), DATE_FORMAT(booking_date, '%b %Y')
       ORDER BY month_key ASC`
    );

    const [popularDestinations] = await pool.query(
      `SELECT
         dst.iata_code,
         dst.city,
         COUNT(b.booking_id) AS bookings_count,
         COALESCE(SUM(CASE WHEN b.payment_status = 'Successful' THEN b.total_amount ELSE 0 END), 0) AS revenue
       FROM bookings b
       INNER JOIN flights f ON b.flight_id = f.flight_id
       INNER JOIN routes r ON f.route_id = r.route_id
       INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
       GROUP BY dst.airport_id, dst.iata_code, dst.city
       ORDER BY bookings_count DESC
       LIMIT 6`
    );

    const [airlineBookings] = await pool.query(
      `SELECT
         al.airline_name,
         al.iata_code,
         COUNT(b.booking_id) AS bookings_count,
         COALESCE(SUM(CASE WHEN b.payment_status = 'Successful' THEN b.total_amount ELSE 0 END), 0) AS revenue
       FROM airlines al
       LEFT JOIN flights f ON al.airline_id = f.airline_id
       LEFT JOIN bookings b ON f.flight_id = b.flight_id
       GROUP BY al.airline_id, al.airline_name, al.iata_code
       ORDER BY bookings_count DESC`
    );

    const [flightOccupancy] = await pool.query(
      `SELECT flight_number, CONCAT(source_code, '-', destination_code) AS route,
              occupancy_rate_pct, reserved_seats, total_capacity
       FROM flight_revenue_view
       ORDER BY occupancy_rate_pct DESC, reserved_seats DESC
       LIMIT 8`
    );

    const [statusDistribution] = await pool.query(
      `SELECT booking_status AS name, COUNT(*) AS value
       FROM bookings
       GROUP BY booking_status`
    );

    const [flightStatusOverview] = await pool.query(
      `SELECT status, COUNT(*) AS count
       FROM flights
       GROUP BY status`
    );

    const [recentBookings] = await pool.query(
      `SELECT booking_id, pnr, account_holder_name, flight_number, source_code, destination_code,
              total_amount, booking_status, payment_status, booking_date
       FROM passenger_booking_history_view
       ORDER BY booking_date DESC
       LIMIT 6`
    );

    const [recentPayments] = await pool.query(
      `SELECT py.payment_id, py.transaction_ref, py.amount, py.payment_method, py.payment_status, py.payment_date, b.pnr
       FROM payments py
       INNER JOIN bookings b ON py.booking_id = b.booking_id
       ORDER BY py.payment_date DESC
       LIMIT 6`
    );

    const [upcomingFlights] = await pool.query(
      `SELECT flight_id, flight_number, airline_name, source_code, destination_code,
              departure_time, flight_status, available_seats, total_inventory_seats
       FROM available_flights_view
       WHERE departure_time >= NOW()
       ORDER BY departure_time ASC
       LIMIT 6`
    );

    return res.json({
      success: true,
      data: {
        kpis: {
          total_passengers: Number(paxStats.total_passengers || 0),
          total_flights: Number(flightStats.total_flights || 0),
          active_flights: Number(flightStats.active_flights || 0),
          total_bookings: Number(bookingStats.total_bookings || 0),
          confirmed_bookings: Number(bookingStats.confirmed_bookings || 0),
          cancelled_bookings: Number(bookingStats.cancelled_bookings || 0),
          total_revenue: Number(bookingStats.total_revenue || 0),
          available_seats: Number(seatStats.available_seats || 0),
          reserved_seats: Number(seatStats.reserved_seats || 0)
        },
        charts: {
          monthly_trends: monthlyTrends.map((m) => ({
            ...m,
            bookings: Number(m.bookings || 0),
            confirmed: Number(m.confirmed || 0),
            cancelled: Number(m.cancelled || 0),
            revenue: Number(m.revenue || 0)
          })),
          popular_destinations: popularDestinations.map((d) => ({
            ...d,
            bookings_count: Number(d.bookings_count || 0),
            revenue: Number(d.revenue || 0)
          })),
          airline_bookings: airlineBookings.map((a) => ({
            ...a,
            bookings_count: Number(a.bookings_count || 0),
            revenue: Number(a.revenue || 0)
          })),
          flight_occupancy: flightOccupancy.map((f) => ({
            ...f,
            occupancy_rate_pct: Number(f.occupancy_rate_pct || 0),
            reserved_seats: Number(f.reserved_seats || 0),
            total_capacity: Number(f.total_capacity || 0)
          })),
          booking_status_distribution: statusDistribution.map((s) => ({
            ...s,
            value: Number(s.value || 0)
          })),
          flight_status_overview: flightStatusOverview.map((s) => ({
            ...s,
            count: Number(s.count || 0)
          }))
        },
        recent_bookings: recentBookings,
        recent_payments: recentPayments,
        upcoming_flights: upcomingFlights
      }
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 2. PASSENGERS MANAGEMENT
// ============================================================================
async function listPassengers(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const [rows] = await pool.query(
      `SELECT p.*, u.email, u.is_active, u.last_login_at,
              COUNT(b.booking_id) AS total_bookings,
              COALESCE(SUM(CASE WHEN b.payment_status = 'Successful' THEN b.total_amount ELSE 0 END), 0) AS lifetime_spend
       FROM passengers p
       INNER JOIN users u ON p.user_id = u.user_id
       LEFT JOIN bookings b ON p.passenger_id = b.passenger_id
       WHERE (? = '' OR CONCAT(p.first_name, ' ', p.last_name) LIKE CONCAT('%', ?, '%') OR u.email LIKE CONCAT('%', ?, '%') OR p.phone LIKE CONCAT('%', ?, '%'))
       GROUP BY p.passenger_id, u.email, u.is_active, u.last_login_at
       ORDER BY p.created_at DESC`,
      [q, q, q, q]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function togglePassengerStatus(req, res, next) {
  try {
    const userId = Number(req.params.userId);
    const { is_active } = req.body;
    await pool.query('UPDATE users SET is_active = ? WHERE user_id = ? AND role = "passenger"', [Boolean(is_active), userId]);
    await logAdminAction(req.user.user_id, 'TOGGLE_PASSENGER_STATUS', 'users', userId, { is_active }, req);
    return res.json({ success: true, message: 'Passenger account status updated.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 3. AIRLINES CRUD
// ============================================================================
async function listAirlines(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT al.*, COUNT(DISTINCT ac.aircraft_id) AS fleet_count, COUNT(DISTINCT f.flight_id) AS flights_count
       FROM airlines al
       LEFT JOIN aircraft ac ON al.airline_id = ac.airline_id
       LEFT JOIN flights f ON al.airline_id = f.airline_id
       GROUP BY al.airline_id
       ORDER BY al.airline_name`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createAirline(req, res, next) {
  try {
    const { airline_name, iata_code, icao_code, country, contact_email, contact_phone } = req.body;
    const [result] = await pool.query(
      `INSERT INTO airlines (airline_name, iata_code, icao_code, country, contact_email, contact_phone)
       VALUES (?, UPPER(?), UPPER(?), ?, ?, ?)`,
      [airline_name.trim(), iata_code.trim(), icao_code.trim(), country.trim(), contact_email || null, contact_phone || null]
    );
    await logAdminAction(req.user.user_id, 'CREATE_AIRLINE', 'airlines', result.insertId, { airline_name, iata_code }, req);
    return res.status(201).json({ success: true, message: 'Airline created.', data: { airline_id: result.insertId } });
  } catch (err) {
    return next(err);
  }
}

async function updateAirline(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { airline_name, iata_code, icao_code, country, contact_email, contact_phone, is_active } = req.body;
    await pool.query(
      `UPDATE airlines
       SET airline_name = ?, iata_code = UPPER(?), icao_code = UPPER(?), country = ?,
           contact_email = ?, contact_phone = ?, is_active = ?
       WHERE airline_id = ?`,
      [airline_name, iata_code, icao_code, country, contact_email || null, contact_phone || null, is_active !== false, id]
    );
    await logAdminAction(req.user.user_id, 'UPDATE_AIRLINE', 'airlines', id, { airline_name }, req);
    return res.json({ success: true, message: 'Airline updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteAirline(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM airlines WHERE airline_id = ?', [id]);
    await logAdminAction(req.user.user_id, 'DELETE_AIRLINE', 'airlines', id, null, req);
    return res.json({ success: true, message: 'Airline deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 4. AIRPORTS CRUD
// ============================================================================
async function listAirports(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM airports ORDER BY country, city');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createAirport(req, res, next) {
  try {
    const { airport_name, iata_code, city, country, timezone, terminal_info } = req.body;
    const [result] = await pool.query(
      `INSERT INTO airports (airport_name, iata_code, city, country, timezone, terminal_info)
       VALUES (?, UPPER(?), ?, ?, ?, ?)`,
      [airport_name.trim(), iata_code.trim(), city.trim(), country.trim(), timezone || 'Asia/Kolkata', terminal_info || null]
    );
    await logAdminAction(req.user.user_id, 'CREATE_AIRPORT', 'airports', result.insertId, { iata_code, city }, req);
    return res.status(201).json({ success: true, message: 'Airport created.', data: { airport_id: result.insertId } });
  } catch (err) {
    return next(err);
  }
}

async function updateAirport(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { airport_name, iata_code, city, country, timezone, terminal_info, is_active } = req.body;
    await pool.query(
      `UPDATE airports
       SET airport_name = ?, iata_code = UPPER(?), city = ?, country = ?, timezone = ?, terminal_info = ?, is_active = ?
       WHERE airport_id = ?`,
      [airport_name, iata_code, city, country, timezone || 'Asia/Kolkata', terminal_info || null, is_active !== false, id]
    );
    await logAdminAction(req.user.user_id, 'UPDATE_AIRPORT', 'airports', id, { iata_code }, req);
    return res.json({ success: true, message: 'Airport updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteAirport(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM airports WHERE airport_id = ?', [id]);
    await logAdminAction(req.user.user_id, 'DELETE_AIRPORT', 'airports', id, null, req);
    return res.json({ success: true, message: 'Airport deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 5. AIRCRAFT & SEAT CONFIGURATION
// ============================================================================
async function listAircraft(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT ac.*, al.airline_name, al.iata_code AS airline_code,
              (SELECT COUNT(*) FROM aircraft_seats s WHERE s.aircraft_id = ac.aircraft_id) AS configured_seats
       FROM aircraft ac
       INNER JOIN airlines al ON ac.airline_id = al.airline_id
       ORDER BY al.airline_name, ac.model`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function generateSeatsForAircraft(conn, aircraftId, economySeats, businessSeats, firstSeats) {
  await conn.query('DELETE FROM aircraft_seats WHERE aircraft_id = ?', [aircraftId]);
  const cols = [
    { letter: 'A', type: 'window', mult: 1.08 },
    { letter: 'B', type: 'middle', mult: 1.00 },
    { letter: 'C', type: 'aisle', mult: 1.04 },
    { letter: 'D', type: 'aisle', mult: 1.04 },
    { letter: 'E', type: 'middle', mult: 1.00 },
    { letter: 'F', type: 'window', mult: 1.08 }
  ];
  const fourCols = cols.filter((c) => !['B', 'E'].includes(c.letter));

  let rowNum = 1;
  const insertSeat = async (seatNum, cabin, seatType, r, colLetter, mult, isExit) => {
    await conn.query(
      `INSERT INTO aircraft_seats (aircraft_id, seat_number, cabin_class, seat_type, row_num, col_letter, price_multiplier, is_exit_row)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [aircraftId, seatNum, cabin, seatType, r, colLetter, mult, isExit]
    );
  };

  let remainingFirst = Number(firstSeats);
  while (remainingFirst > 0) {
    const rowCols = remainingFirst <= 4 ? fourCols : cols;
    for (const c of rowCols) {
      if (remainingFirst <= 0) break;
      await insertSeat(`${rowNum}${c.letter}`, 'first', c.type, rowNum, c.letter, c.mult, false);
      remainingFirst -= 1;
    }
    rowNum += 1;
  }

  let remainingBiz = Number(businessSeats);
  while (remainingBiz > 0) {
    const rowCols = remainingBiz <= 4 || Number(businessSeats) === 8 ? fourCols : cols;
    for (const c of rowCols) {
      if (remainingBiz <= 0) break;
      await insertSeat(`${rowNum}${c.letter}`, 'business', c.type, rowNum, c.letter, c.mult, false);
      remainingBiz -= 1;
    }
    rowNum += 1;
  }

  let remainingEco = Number(economySeats);
  let ecoRowIdx = 0;
  while (remainingEco > 0) {
    for (const c of cols) {
      if (remainingEco <= 0) break;
      await insertSeat(`${rowNum}${c.letter}`, 'economy', c.type, rowNum, c.letter, c.mult, ecoRowIdx === 1);
      remainingEco -= 1;
    }
    rowNum += 1;
    ecoRowIdx += 1;
  }
}

async function createAircraft(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { airline_id, registration_number, model, manufacturer, economy_seats, business_seats, first_class_seats, status } = req.body;
    const total = Number(economy_seats) + Number(business_seats) + Number(first_class_seats);
    if (total <= 0) {
      return res.status(400).json({ success: false, message: 'Total seats must be greater than zero.' });
    }

    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO aircraft (airline_id, registration_number, model, manufacturer, total_seats, economy_seats, business_seats, first_class_seats, seat_layout_config, status)
       VALUES (?, UPPER(?), ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(airline_id),
        registration_number.trim(),
        model.trim(),
        manufacturer.trim(),
        total,
        Number(economy_seats),
        Number(business_seats),
        Number(first_class_seats),
        JSON.stringify({ colsPerRow: 6, aisleAfter: 'C' }),
        status || 'active'
      ]
    );

    await generateSeatsForAircraft(conn, result.insertId, economy_seats, business_seats, first_class_seats);
    await conn.commit();
    await logAdminAction(req.user.user_id, 'CREATE_AIRCRAFT', 'aircraft', result.insertId, { registration_number, model, total }, req);
    return res.status(201).json({ success: true, message: 'Aircraft and seat map created.', data: { aircraft_id: result.insertId } });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function updateAircraft(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { airline_id, registration_number, model, manufacturer, status } = req.body;
    await pool.query(
      `UPDATE aircraft SET airline_id = ?, registration_number = UPPER(?), model = ?, manufacturer = ?, status = ?
       WHERE aircraft_id = ?`,
      [Number(airline_id), registration_number.trim(), model.trim(), manufacturer.trim(), status || 'active', id]
    );
    await logAdminAction(req.user.user_id, 'UPDATE_AIRCRAFT', 'aircraft', id, { registration_number, status }, req);
    return res.json({ success: true, message: 'Aircraft updated.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 6. ROUTES CRUD
// ============================================================================
async function listRoutes(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*,
              src.iata_code AS source_code, src.city AS source_city, src.airport_name AS source_name,
              dst.iata_code AS destination_code, dst.city AS destination_city, dst.airport_name AS destination_name,
              COUNT(f.flight_id) AS flights_count
       FROM routes r
       INNER JOIN airports src ON r.source_airport_id = src.airport_id
       INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
       LEFT JOIN flights f ON r.route_id = f.route_id
       GROUP BY r.route_id
       ORDER BY src.city, dst.city`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createRoute(req, res, next) {
  try {
    const { source_airport_id, destination_airport_id, distance_km, estimated_duration_mins, is_available } = req.body;
    if (Number(source_airport_id) === Number(destination_airport_id)) {
      return res.status(400).json({ success: false, message: 'Source and destination airports cannot be the same.' });
    }
    const [result] = await pool.query(
      `INSERT INTO routes (source_airport_id, destination_airport_id, distance_km, estimated_duration_mins, is_available)
       VALUES (?, ?, ?, ?, ?)`,
      [Number(source_airport_id), Number(destination_airport_id), Number(distance_km), Number(estimated_duration_mins), is_available !== false]
    );
    await logAdminAction(req.user.user_id, 'CREATE_ROUTE', 'routes', result.insertId, { source_airport_id, destination_airport_id }, req);
    return res.status(201).json({ success: true, message: 'Route created.', data: { route_id: result.insertId } });
  } catch (err) {
    return next(err);
  }
}

async function updateRoute(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { source_airport_id, destination_airport_id, distance_km, estimated_duration_mins, is_available } = req.body;
    if (Number(source_airport_id) === Number(destination_airport_id)) {
      return res.status(400).json({ success: false, message: 'Source and destination airports cannot be the same.' });
    }
    await pool.query(
      `UPDATE routes SET source_airport_id = ?, destination_airport_id = ?, distance_km = ?, estimated_duration_mins = ?, is_available = ?
       WHERE route_id = ?`,
      [Number(source_airport_id), Number(destination_airport_id), Number(distance_km), Number(estimated_duration_mins), is_available !== false, id]
    );
    await logAdminAction(req.user.user_id, 'UPDATE_ROUTE', 'routes', id, { distance_km, is_available }, req);
    return res.json({ success: true, message: 'Route updated.' });
  } catch (err) {
    return next(err);
  }
}

async function deleteRoute(req, res, next) {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM routes WHERE route_id = ?', [id]);
    await logAdminAction(req.user.user_id, 'DELETE_ROUTE', 'routes', id, null, req);
    return res.json({ success: true, message: 'Route deleted.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 7. FLIGHTS CRUD & SCHEDULE CONFLICT VALIDATION
// ============================================================================
async function listFlights(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const status = (req.query.status || '').trim();
    const [rows] = await pool.query(
      `SELECT * FROM available_flights_view
       WHERE (? = '' OR flight_number LIKE CONCAT('%', ?, '%') OR source_code LIKE CONCAT('%', ?, '%') OR destination_code LIKE CONCAT('%', ?, '%') OR airline_name LIKE CONCAT('%', ?, '%'))
         AND (? = '' OR flight_status = ?)
       ORDER BY departure_time DESC`,
      [q, q, q, q, q, status, status]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createFlight(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      flight_number,
      airline_id,
      aircraft_id,
      route_id,
      departure_time,
      arrival_time,
      base_fare,
      business_fare_multiplier = 1.85,
      first_fare_multiplier = 3.10,
      status = 'Scheduled',
      gate_number,
      terminal
    } = req.body;

    const dep = new Date(departure_time);
    const arr = new Date(arrival_time);
    if (Number.isNaN(dep.getTime()) || Number.isNaN(arr.getTime()) || arr <= dep) {
      return res.status(400).json({ success: false, message: 'Arrival time must be strictly after departure time.' });
    }
    const durationMins = Math.round((arr.getTime() - dep.getTime()) / 60000);

    // Check route availability
    const [routeRows] = await conn.query('SELECT * FROM routes WHERE route_id = ?', [Number(route_id)]);
    if (!routeRows.length || !routeRows[0].is_available) {
      return res.status(400).json({ success: false, message: 'Selected route is invalid or unavailable.' });
    }

    // Check conflicting schedule for same flight_number or same aircraft
    const [conflicts] = await conn.query(
      `SELECT flight_id, flight_number FROM flights
       WHERE status <> 'Cancelled'
         AND ((UPPER(flight_number) = UPPER(?) AND departure_time < ? AND arrival_time > ?)
              OR (aircraft_id = ? AND departure_time < ? AND arrival_time > ?))`,
      [flight_number.trim(), arr, dep, Number(aircraft_id), arr, dep]
    );
    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Schedule conflict: flight number or aircraft is already scheduled during this time window.'
      });
    }

    const [acRows] = await conn.query('SELECT economy_seats, business_seats, first_class_seats FROM aircraft WHERE aircraft_id = ?', [Number(aircraft_id)]);
    if (!acRows.length) {
      return res.status(404).json({ success: false, message: 'Selected aircraft not found.' });
    }
    const ac = acRows[0];

    await conn.beginTransaction();
    const [resInsert] = await conn.query(
      `INSERT INTO flights
       (flight_number, airline_id, aircraft_id, route_id, departure_time, arrival_time, duration_mins,
        economy_capacity, business_capacity, first_class_capacity, base_fare,
        business_fare_multiplier, first_fare_multiplier, status, gate_number, terminal, is_simulated)
       VALUES (UPPER(?), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        flight_number.trim(),
        Number(airline_id),
        Number(aircraft_id),
        Number(route_id),
        dep,
        arr,
        durationMins,
        ac.economy_seats,
        ac.business_seats,
        ac.first_class_seats,
        Number(base_fare),
        Number(business_fare_multiplier),
        Number(first_fare_multiplier),
        status,
        gate_number || 'A01',
        terminal || 'T1'
      ]
    );

    const flightId = resInsert.insertId;
    await conn.query('CALL sp_generate_flight_seat_inventory(?)', [flightId]);
    await conn.commit();

    await logAdminAction(req.user.user_id, 'CREATE_FLIGHT', 'flights', flightId, { flight_number, base_fare }, req);
    return res.status(201).json({ success: true, message: 'Flight scheduled and seat inventory generated.', data: { flight_id: flightId } });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function updateFlight(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { departure_time, arrival_time, base_fare, status, gate_number, terminal } = req.body;

    const [existing] = await pool.query('SELECT * FROM flights WHERE flight_id = ?', [id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Flight not found.' });

    const dep = departure_time ? new Date(departure_time) : new Date(existing[0].departure_time);
    const arr = arrival_time ? new Date(arrival_time) : new Date(existing[0].arrival_time);
    if (arr <= dep) {
      return res.status(400).json({ success: false, message: 'Arrival time must be after departure time.' });
    }
    const durationMins = Math.round((arr.getTime() - dep.getTime()) / 60000);

    await pool.query(
      `UPDATE flights
       SET departure_time = ?, arrival_time = ?, duration_mins = ?,
           base_fare = COALESCE(?, base_fare),
           status = COALESCE(?, status),
           gate_number = COALESCE(?, gate_number),
           terminal = COALESCE(?, terminal)
       WHERE flight_id = ?`,
      [dep, arr, durationMins, base_fare ? Number(base_fare) : null, status || null, gate_number || null, terminal || null, id]
    );

    await logAdminAction(req.user.user_id, 'UPDATE_FLIGHT', 'flights', id, { status, base_fare }, req);
    return res.json({ success: true, message: 'Flight updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 8. SEAT INVENTORY MANAGEMENT
// ============================================================================
async function manageSeatInventory(req, res, next) {
  try {
    const inventoryId = Number(req.params.inventoryId);
    const { status, seat_price } = req.body;

    const [rows] = await pool.query('SELECT status FROM flight_seat_inventory WHERE inventory_id = ?', [inventoryId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Seat inventory record not found.' });
    if (rows[0].status === 'reserved' && status && status !== 'reserved') {
      return res.status(400).json({ success: false, message: 'Cannot unblock or modify a seat with an active passenger reservation.' });
    }

    await pool.query(
      `UPDATE flight_seat_inventory
       SET status = COALESCE(?, status),
           seat_price = COALESCE(?, seat_price)
       WHERE inventory_id = ?`,
      [status || null, seat_price ? Number(seat_price) : null, inventoryId]
    );
    await logAdminAction(req.user.user_id, 'UPDATE_SEAT_INVENTORY', 'flight_seat_inventory', inventoryId, { status, seat_price }, req);
    return res.json({ success: true, message: 'Seat configuration updated.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 9. BOOKINGS, PAYMENTS, CANCELLATIONS & POLICIES
// ============================================================================
async function listBookings(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const status = (req.query.status || '').trim();
    const [rows] = await pool.query(
      `SELECT * FROM passenger_booking_history_view
       WHERE (? = '' OR pnr LIKE CONCAT('%', ?, '%') OR account_holder_name LIKE CONCAT('%', ?, '%') OR flight_number LIKE CONCAT('%', ?, '%') OR account_email LIKE CONCAT('%', ?, '%'))
         AND (? = '' OR booking_status = ?)
       ORDER BY booking_date DESC`,
      [q, q, q, q, q, status, status]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { booking_status } = req.body;
    if (!['Pending', 'Confirmed', 'Completed'].includes(booking_status)) {
      return res.status(400).json({ success: false, message: 'Use cancellation workflow to cancel bookings.' });
    }
    await pool.query('UPDATE bookings SET booking_status = ? WHERE booking_id = ?', [booking_status, id]);
    await logAdminAction(req.user.user_id, 'UPDATE_BOOKING_STATUS', 'bookings', id, { booking_status }, req);
    return res.json({ success: true, message: 'Booking status updated.' });
  } catch (err) {
    return next(err);
  }
}

async function listPayments(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT py.*, b.pnr, b.booking_status, CONCAT(p.first_name, ' ', p.last_name) AS passenger_name,
              f.flight_number
       FROM payments py
       INNER JOIN bookings b ON py.booking_id = b.booking_id
       INNER JOIN passengers p ON b.passenger_id = p.passenger_id
       INNER JOIN flights f ON b.flight_id = f.flight_id
       ORDER BY py.payment_date DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function listCancellations(_req, res, next) {
  try {
    const [cancellations] = await pool.query(
      `SELECT c.*, b.pnr, b.total_amount, CONCAT(p.first_name, ' ', p.last_name) AS passenger_name,
              f.flight_number, rf.refund_amount, rf.refund_status, rf.refund_transaction_ref, rf.refund_date
       FROM cancellations c
       INNER JOIN bookings b ON c.booking_id = b.booking_id
       INNER JOIN passengers p ON b.passenger_id = p.passenger_id
       INNER JOIN flights f ON b.flight_id = f.flight_id
       LEFT JOIN refunds rf ON c.cancellation_id = rf.cancellation_id
       ORDER BY c.cancellation_date DESC`
    );
    const [policies] = await pool.query('SELECT * FROM cancellation_policies ORDER BY min_hours_before_departure DESC');
    return res.json({ success: true, data: { cancellations, policies } });
  } catch (err) {
    return next(err);
  }
}

async function updateCancellationPolicy(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { policy_name, min_hours_before_departure, refund_percentage, flat_cancellation_fee, is_active } = req.body;
    await pool.query(
      `UPDATE cancellation_policies
       SET policy_name = ?, min_hours_before_departure = ?, refund_percentage = ?, flat_cancellation_fee = ?, is_active = ?
       WHERE policy_id = ?`,
      [policy_name, Number(min_hours_before_departure), Number(refund_percentage), Number(flat_cancellation_fee), is_active !== false, id]
    );
    await logAdminAction(req.user.user_id, 'UPDATE_CANCELLATION_POLICY', 'cancellation_policies', id, { refund_percentage, flat_cancellation_fee }, req);
    return res.json({ success: true, message: 'Cancellation policy updated.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 10. PROMOTIONAL OFFERS CRUD
// ============================================================================
async function listOffers(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM promotional_offers ORDER BY created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function createOffer(req, res, next) {
  try {
    const { promo_code, title, description, discount_type, discount_value, min_booking_amount, max_discount, valid_from, valid_until, usage_limit } = req.body;
    const [result] = await pool.query(
      `INSERT INTO promotional_offers
       (promo_code, title, description, discount_type, discount_value, min_booking_amount, max_discount, valid_from, valid_until, usage_limit)
       VALUES (UPPER(?), ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [promo_code.trim(), title.trim(), description || null, discount_type, Number(discount_value), Number(min_booking_amount || 0), max_discount ? Number(max_discount) : null, new Date(valid_from), new Date(valid_until), Number(usage_limit || 100)]
    );
    await logAdminAction(req.user.user_id, 'CREATE_OFFER', 'promotional_offers', result.insertId, { promo_code }, req);
    return res.status(201).json({ success: true, message: 'Promotional offer created.' });
  } catch (err) {
    return next(err);
  }
}

async function toggleOffer(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { is_active } = req.body;
    await pool.query('UPDATE promotional_offers SET is_active = ? WHERE offer_id = ?', [Boolean(is_active), id]);
    await logAdminAction(req.user.user_id, 'TOGGLE_OFFER', 'promotional_offers', id, { is_active }, req);
    return res.json({ success: true, message: 'Offer status updated.' });
  } catch (err) {
    return next(err);
  }
}

// ============================================================================
// 11. REPORTS & ACTIVITY LOGS
// ============================================================================
async function getReports(_req, res, next) {
  try {
    const [flightRevenue] = await pool.query('SELECT * FROM flight_revenue_view ORDER BY net_revenue DESC');
    const [routePerformance] = await pool.query(
      `SELECT
         CONCAT(src.iata_code, ' -> ', dst.iata_code) AS corridor,
         src.city AS source_city,
         dst.city AS destination_city,
         r.distance_km,
         COUNT(DISTINCT f.flight_id) AS scheduled_flights,
         COUNT(DISTINCT b.booking_id) AS total_bookings,
         COALESCE(SUM(CASE WHEN b.payment_status = 'Successful' THEN b.total_amount ELSE 0 END), 0) AS total_revenue
       FROM routes r
       INNER JOIN airports src ON r.source_airport_id = src.airport_id
       INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
       LEFT JOIN flights f ON r.route_id = f.route_id
       LEFT JOIN bookings b ON f.flight_id = b.flight_id
       GROUP BY r.route_id, src.iata_code, dst.iata_code, src.city, dst.city, r.distance_km
       ORDER BY total_revenue DESC`
    );
    const [paymentBreakdown] = await pool.query(
      `SELECT payment_method, payment_status, COUNT(*) AS tx_count, COALESCE(SUM(amount), 0) AS total_amount
       FROM payments
       GROUP BY payment_method, payment_status
       ORDER BY total_amount DESC`
    );
    return res.json({
      success: true,
      data: {
        flight_revenue: flightRevenue,
        route_performance: routePerformance,
        payment_breakdown: paymentBreakdown
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function getActivityLogs(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT l.*, u.email AS actor_email, u.role AS actor_role
       FROM admin_activity_logs l
       LEFT JOIN users u ON l.admin_user_id = u.user_id
       ORDER BY l.created_at DESC
       LIMIT 100`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardAnalytics,
  listPassengers,
  togglePassengerStatus,
  listAirlines,
  createAirline,
  updateAirline,
  deleteAirline,
  listAirports,
  createAirport,
  updateAirport,
  deleteAirport,
  listAircraft,
  createAircraft,
  updateAircraft,
  listRoutes,
  createRoute,
  updateRoute,
  deleteRoute,
  listFlights,
  createFlight,
  updateFlight,
  manageSeatInventory,
  listBookings,
  updateBookingStatus,
  listPayments,
  listCancellations,
  updateCancellationPolicy,
  listOffers,
  createOffer,
  toggleOffer,
  getReports,
  getActivityLogs
};
