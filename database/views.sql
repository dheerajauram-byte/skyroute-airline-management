-- ============================================================================
-- SKYROUTE - DATABASE VIEWS
-- ============================================================================
USE skyroute_airline_db;

-- 1. Available Flights View (real-time seat availability per cabin & totals)
CREATE OR REPLACE VIEW available_flights_view AS
SELECT
  f.flight_id,
  f.flight_number,
  al.airline_id,
  al.airline_name,
  al.iata_code AS airline_code,
  ac.aircraft_id,
  ac.model AS aircraft_model,
  ac.registration_number,
  r.route_id,
  r.distance_km,
  src.airport_id AS source_airport_id,
  src.iata_code AS source_code,
  src.airport_name AS source_airport_name,
  src.city AS source_city,
  src.country AS source_country,
  dst.airport_id AS destination_airport_id,
  dst.iata_code AS destination_code,
  dst.airport_name AS destination_airport_name,
  dst.city AS destination_city,
  dst.country AS destination_country,
  f.departure_time,
  f.arrival_time,
  f.duration_mins,
  f.base_fare,
  ROUND(f.base_fare * f.business_fare_multiplier, 2) AS business_fare,
  ROUND(f.base_fare * f.first_fare_multiplier, 2) AS first_class_fare,
  f.status AS flight_status,
  f.gate_number,
  f.terminal,
  f.is_simulated,
  COALESCE(SUM(CASE WHEN fsi.status = 'available' THEN 1 ELSE 0 END), 0) AS available_seats,
  COALESCE(SUM(CASE WHEN fsi.status = 'available' AND fsi.cabin_class = 'economy' THEN 1 ELSE 0 END), 0) AS available_economy,
  COALESCE(SUM(CASE WHEN fsi.status = 'available' AND fsi.cabin_class = 'business' THEN 1 ELSE 0 END), 0) AS available_business,
  COALESCE(SUM(CASE WHEN fsi.status = 'available' AND fsi.cabin_class = 'first' THEN 1 ELSE 0 END), 0) AS available_first,
  COUNT(fsi.inventory_id) AS total_inventory_seats
FROM flights f
INNER JOIN airlines al ON f.airline_id = al.airline_id
INNER JOIN aircraft ac ON f.aircraft_id = ac.aircraft_id
INNER JOIN routes r ON f.route_id = r.route_id
INNER JOIN airports src ON r.source_airport_id = src.airport_id
INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
LEFT JOIN flight_seat_inventory fsi ON f.flight_id = fsi.flight_id
GROUP BY
  f.flight_id, f.flight_number, al.airline_id, al.airline_name, al.iata_code,
  ac.aircraft_id, ac.model, ac.registration_number, r.route_id, r.distance_km,
  src.airport_id, src.iata_code, src.airport_name, src.city, src.country,
  dst.airport_id, dst.iata_code, dst.airport_name, dst.city, dst.country,
  f.departure_time, f.arrival_time, f.duration_mins, f.base_fare,
  f.business_fare_multiplier, f.first_fare_multiplier,
  f.status, f.gate_number, f.terminal, f.is_simulated;

-- 2. Confirmed Bookings View
CREATE OR REPLACE VIEW confirmed_bookings_view AS
SELECT
  b.booking_id,
  b.pnr,
  b.trip_group_ref,
  b.trip_type,
  b.cabin_class,
  b.booking_date,
  b.num_passengers,
  b.subtotal_amount,
  b.discount_amount,
  b.tax_amount,
  b.total_amount,
  b.booking_status,
  b.payment_status,
  p.passenger_id,
  CONCAT(p.first_name, ' ', p.last_name) AS passenger_name,
  u.email AS passenger_email,
  p.phone AS passenger_phone,
  f.flight_id,
  f.flight_number,
  al.airline_name,
  al.iata_code AS airline_code,
  src.iata_code AS source_code,
  src.city AS source_city,
  dst.iata_code AS destination_code,
  dst.city AS destination_city,
  f.departure_time,
  f.arrival_time,
  f.status AS flight_status
FROM bookings b
INNER JOIN passengers p ON b.passenger_id = p.passenger_id
INNER JOIN users u ON p.user_id = u.user_id
INNER JOIN flights f ON b.flight_id = f.flight_id
INNER JOIN airlines al ON f.airline_id = al.airline_id
INNER JOIN routes r ON f.route_id = r.route_id
INNER JOIN airports src ON r.source_airport_id = src.airport_id
INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
WHERE b.booking_status IN ('Confirmed', 'Completed');

-- 3. Passenger Booking History View (all statuses, seats, payment & cancellation summary)
CREATE OR REPLACE VIEW passenger_booking_history_view AS
SELECT
  b.booking_id,
  b.pnr,
  b.trip_group_ref,
  b.passenger_id,
  p.user_id,
  CONCAT(p.first_name, ' ', p.last_name) AS account_holder_name,
  u.email AS account_email,
  b.flight_id,
  f.flight_number,
  al.airline_name,
  al.iata_code AS airline_code,
  src.iata_code AS source_code,
  src.airport_name AS source_airport_name,
  src.city AS source_city,
  dst.iata_code AS destination_code,
  dst.airport_name AS destination_airport_name,
  dst.city AS destination_city,
  f.departure_time,
  f.arrival_time,
  f.duration_mins,
  f.gate_number,
  f.terminal,
  f.status AS flight_status,
  b.trip_type,
  b.cabin_class,
  b.booking_date,
  b.num_passengers,
  b.subtotal_amount,
  b.discount_amount,
  b.tax_amount,
  b.total_amount,
  b.booking_status,
  b.payment_status,
  GROUP_CONCAT(DISTINCT bs.seat_number ORDER BY bs.seat_number SEPARATOR ', ') AS seat_numbers,
  c.cancellation_date,
  c.cancellation_reason,
  c.cancellation_fee,
  rf.refund_amount,
  rf.refund_status,
  rf.refund_transaction_ref
FROM bookings b
INNER JOIN passengers p ON b.passenger_id = p.passenger_id
INNER JOIN users u ON p.user_id = u.user_id
INNER JOIN flights f ON b.flight_id = f.flight_id
INNER JOIN airlines al ON f.airline_id = al.airline_id
INNER JOIN routes r ON f.route_id = r.route_id
INNER JOIN airports src ON r.source_airport_id = src.airport_id
INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
LEFT JOIN booking_seats bs ON b.booking_id = bs.booking_id
LEFT JOIN cancellations c ON b.booking_id = c.booking_id
LEFT JOIN refunds rf ON c.cancellation_id = rf.cancellation_id
GROUP BY
  b.booking_id, b.pnr, b.trip_group_ref, b.passenger_id, p.user_id,
  p.first_name, p.last_name, u.email, b.flight_id, f.flight_number,
  al.airline_name, al.iata_code, src.iata_code, src.airport_name, src.city,
  dst.iata_code, dst.airport_name, dst.city, f.departure_time, f.arrival_time,
  f.duration_mins, f.gate_number, f.terminal, f.status, b.trip_type,
  b.cabin_class, b.booking_date, b.num_passengers, b.subtotal_amount,
  b.discount_amount, b.tax_amount, b.total_amount, b.booking_status,
  b.payment_status, c.cancellation_date, c.cancellation_reason,
  c.cancellation_fee, rf.refund_amount, rf.refund_status, rf.refund_transaction_ref;

-- 4. Flight Revenue & Occupancy View
CREATE OR REPLACE VIEW flight_revenue_view AS
SELECT
  f.flight_id,
  f.flight_number,
  al.airline_name,
  al.iata_code AS airline_code,
  src.iata_code AS source_code,
  src.city AS source_city,
  dst.iata_code AS destination_code,
  dst.city AS destination_city,
  f.departure_time,
  f.status AS flight_status,
  (f.economy_capacity + f.business_capacity + f.first_class_capacity) AS total_capacity,
  COALESCE(inv.reserved_seats, 0) AS reserved_seats,
  COALESCE(inv.available_seats, 0) AS available_seats,
  ROUND(
    CASE
      WHEN (f.economy_capacity + f.business_capacity + f.first_class_capacity) > 0
      THEN (COALESCE(inv.reserved_seats, 0) * 100.0) / (f.economy_capacity + f.business_capacity + f.first_class_capacity)
      ELSE 0
    END, 2
  ) AS occupancy_rate_pct,
  COALESCE(bk.total_bookings, 0) AS total_bookings,
  COALESCE(bk.confirmed_bookings, 0) AS confirmed_bookings,
  COALESCE(bk.cancelled_bookings, 0) AS cancelled_bookings,
  COALESCE(bk.gross_revenue, 0.00) AS gross_revenue,
  COALESCE(bk.total_refunded, 0.00) AS total_refunded,
  COALESCE(bk.gross_revenue, 0.00) - COALESCE(bk.total_refunded, 0.00) AS net_revenue
FROM flights f
INNER JOIN airlines al ON f.airline_id = al.airline_id
INNER JOIN routes r ON f.route_id = r.route_id
INNER JOIN airports src ON r.source_airport_id = src.airport_id
INNER JOIN airports dst ON r.destination_airport_id = dst.airport_id
LEFT JOIN (
  SELECT
    flight_id,
    SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) AS reserved_seats,
    SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available_seats
  FROM flight_seat_inventory
  GROUP BY flight_id
) inv ON f.flight_id = inv.flight_id
LEFT JOIN (
  SELECT
    b.flight_id,
    COUNT(DISTINCT b.booking_id) AS total_bookings,
    COUNT(DISTINCT CASE WHEN b.booking_status IN ('Confirmed', 'Completed') THEN b.booking_id END) AS confirmed_bookings,
    COUNT(DISTINCT CASE WHEN b.booking_status = 'Cancelled' THEN b.booking_id END) AS cancelled_bookings,
    SUM(CASE WHEN b.payment_status = 'Successful' THEN b.total_amount ELSE 0 END) AS gross_revenue,
    SUM(COALESCE(rf.refund_amount, 0)) AS total_refunded
  FROM bookings b
  LEFT JOIN refunds rf ON b.booking_id = rf.booking_id AND rf.refund_status = 'Processed'
  GROUP BY b.flight_id
) bk ON f.flight_id = bk.flight_id;
