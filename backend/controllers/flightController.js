const { pool } = require('../config/db');

async function getPublicAirports(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT airport_id, airport_name, iata_code, city, country, timezone, terminal_info
       FROM airports WHERE is_active = TRUE ORDER BY country, city`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function getPublicAirlines(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT airline_id, airline_name, iata_code, icao_code, country
       FROM airlines WHERE is_active = TRUE ORDER BY airline_name`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function getActiveOffers(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT offer_id, promo_code, title, description, discount_type, discount_value,
              min_booking_amount, max_discount, valid_from, valid_until
       FROM promotional_offers
       WHERE is_active = TRUE AND NOW() BETWEEN valid_from AND valid_until AND used_count < usage_limit
       ORDER BY discount_value DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function getFeaturedFlights(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM available_flights_view
       WHERE flight_status IN ('Scheduled', 'Boarding', 'Delayed')
         AND departure_time >= NOW()
         AND available_seats > 0
       ORDER BY departure_time ASC
       LIMIT 8`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
}

async function searchFlights(req, res, next) {
  try {
    const {
      from = '',
      to = '',
      departure_date = '',
      return_date = '',
      passengers = 1,
      cabin_class = 'economy',
      trip_type = 'one_way',
      airline_id = '',
      non_stop = 'true',
      sort_by = 'departure_asc'
    } = req.query;

    const paxCount = Math.max(1, Math.min(9, Number(passengers) || 1));
    const validCabin = ['economy', 'business', 'first'].includes(cabin_class) ? cabin_class : 'economy';

    const buildQuery = (src, dst, dateStr) => {
      const conditions = [`v.flight_status IN ('Scheduled', 'Boarding', 'Delayed')`];
      const params = [];

      if (src) {
        conditions.push(`(UPPER(v.source_code) = UPPER(?) OR LOWER(v.source_city) LIKE CONCAT('%', LOWER(?), '%'))`);
        params.push(src.trim(), src.trim());
      }
      if (dst) {
        conditions.push(`(UPPER(v.destination_code) = UPPER(?) OR LOWER(v.destination_city) LIKE CONCAT('%', LOWER(?), '%'))`);
        params.push(dst.trim(), dst.trim());
      }
      if (dateStr) {
        conditions.push(`DATE(v.departure_time) = ?`);
        params.push(dateStr);
      } else {
        conditions.push(`v.departure_time >= NOW()`);
      }
      if (airline_id) {
        conditions.push(`v.airline_id = ?`);
        params.push(Number(airline_id));
      }

      const cabinCol =
        validCabin === 'business'
          ? 'v.available_business'
          : validCabin === 'first'
            ? 'v.available_first'
            : 'v.available_economy';

      const fareCol =
        validCabin === 'business'
          ? 'v.business_fare'
          : validCabin === 'first'
            ? 'v.first_class_fare'
            : 'v.base_fare';

      conditions.push(`${cabinCol} >= ?`);
      params.push(paxCount);

      let orderBy = 'v.departure_time ASC';
      if (sort_by === 'fare_asc') orderBy = `${fareCol} ASC, v.departure_time ASC`;
      if (sort_by === 'fare_desc') orderBy = `${fareCol} DESC, v.departure_time ASC`;
      if (sort_by === 'departure_desc') orderBy = 'v.departure_time DESC';
      if (sort_by === 'duration_asc') orderBy = 'v.duration_mins ASC';

      const sql = `
        SELECT v.*, ${fareCol} AS display_fare, ${cabinCol} AS cabin_available_seats, TRUE AS is_non_stop
        FROM available_flights_view v
        WHERE ${conditions.join(' AND ')}
        ORDER BY ${orderBy}
      `;
      return { sql, params };
    };

    const outboundQ = buildQuery(from, to, departure_date);
    const [outbound] = await pool.query(outboundQ.sql, outboundQ.params);

    let inbound = [];
    if (trip_type === 'round_trip' && from && to) {
      const inboundQ = buildQuery(to, from, return_date);
      const [inRows] = await pool.query(inboundQ.sql, inboundQ.params);
      inbound = inRows;
    }

    return res.json({
      success: true,
      data: {
        trip_type,
        cabin_class: validCabin,
        passengers: paxCount,
        non_stop: non_stop !== 'false',
        outbound,
        inbound
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function getFlightDetails(req, res, next) {
  try {
    const flightId = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT v.*, ac.manufacturer, ac.total_seats, ac.economy_seats, ac.business_seats,
              ac.first_class_seats, ac.seat_layout_config,
              src.terminal_info AS source_terminal_info,
              dst.terminal_info AS destination_terminal_info
       FROM available_flights_view v
       INNER JOIN aircraft ac ON v.aircraft_id = ac.aircraft_id
       INNER JOIN airports src ON v.source_airport_id = src.airport_id
       INNER JOIN airports dst ON v.destination_airport_id = dst.airport_id
       WHERE v.flight_id = ?`,
      [flightId]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Flight not found.' });
    }

    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function getFlightSeatMap(req, res, next) {
  try {
    const flightId = Number(req.params.id);
    const [flightRows] = await pool.query(
      `SELECT f.flight_id, f.flight_number, f.base_fare, f.business_fare_multiplier,
              f.first_fare_multiplier, f.status, ac.model, ac.seat_layout_config
       FROM flights f
       INNER JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
       WHERE f.flight_id = ?`,
      [flightId]
    );

    if (!flightRows.length) {
      return res.status(404).json({ success: false, message: 'Flight not found.' });
    }

    const [seats] = await pool.query(
      `SELECT fsi.inventory_id, fsi.flight_id, fsi.aircraft_seat_id, fsi.cabin_class,
              fsi.seat_price, fsi.status,
              s.seat_number, s.seat_type, s.row_num, s.col_letter, s.is_exit_row
       FROM flight_seat_inventory fsi
       INNER JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id
       WHERE fsi.flight_id = ?
       ORDER BY s.row_num ASC, s.col_letter ASC`,
      [flightId]
    );

    return res.json({
      success: true,
      data: {
        flight: flightRows[0],
        seats
      }
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPublicAirports,
  getPublicAirlines,
  getActiveOffers,
  getFeaturedFlights,
  searchFlights,
  getFlightDetails,
  getFlightSeatMap
};
