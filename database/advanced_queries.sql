-- ============================================================================
-- SKYROUTE - ADVANCED DBMS SQL QUERIES DEMONSTRATION
-- Covers: Aggregates, GROUP BY/HAVING, DISTINCT, INNER/LEFT/RIGHT/SELF JOIN,
--         Nested Subqueries, Correlated Subqueries, EXISTS, IN, Views & Procs
-- ============================================================================
USE skyroute_airline_db;

-- 1. DISTINCT + WHERE + ORDER BY: Distinct active destination cities served
SELECT DISTINCT a.city, a.country, a.iata_code
FROM airports a
INNER JOIN routes r ON a.airport_id = r.destination_airport_id
WHERE r.is_available = TRUE
ORDER BY a.country, a.city;

-- 2. INNER JOIN + GROUP BY + HAVING + Aggregates: Airlines with >= 2 flights and total revenue
SELECT
  al.airline_name,
  al.iata_code,
  COUNT(DISTINCT f.flight_id) AS total_flights,
  COUNT(DISTINCT b.booking_id) AS total_bookings,
  COALESCE(SUM(CASE WHEN b.payment_status = 'Successful' THEN b.total_amount ELSE 0 END), 0) AS total_revenue
FROM airlines al
INNER JOIN flights f ON al.airline_id = f.airline_id
LEFT JOIN bookings b ON f.flight_id = b.flight_id
GROUP BY al.airline_id, al.airline_name, al.iata_code
HAVING COUNT(DISTINCT f.flight_id) >= 2
ORDER BY total_revenue DESC;

-- 3. LEFT JOIN: All passengers including those with zero bookings
SELECT
  p.passenger_id,
  CONCAT(p.first_name, ' ', p.last_name) AS passenger_name,
  p.city,
  COUNT(b.booking_id) AS bookings_count,
  COALESCE(SUM(b.total_amount), 0.00) AS total_spent
FROM passengers p
LEFT JOIN bookings b ON p.passenger_id = b.passenger_id
GROUP BY p.passenger_id, p.first_name, p.last_name, p.city
ORDER BY total_spent DESC;

-- 4. RIGHT JOIN: All promotional offers and their booking usage (including unused offers)
SELECT
  po.promo_code,
  po.title,
  po.discount_type,
  po.discount_value,
  COUNT(bo.booking_offer_id) AS times_applied,
  COALESCE(SUM(bo.discount_applied), 0.00) AS total_discount_given
FROM booking_offers bo
RIGHT JOIN promotional_offers po ON bo.offer_id = po.offer_id
GROUP BY po.offer_id, po.promo_code, po.title, po.discount_type, po.discount_value
ORDER BY times_applied DESC;

-- 5. SELF JOIN: Find return-trip route pairs (A -> B and B -> A)
SELECT
  r1.route_id AS outbound_route_id,
  CONCAT(src.iata_code, ' -> ', dst.iata_code) AS outbound_corridor,
  r2.route_id AS return_route_id,
  CONCAT(dst.iata_code, ' -> ', src.iata_code) AS return_corridor,
  r1.distance_km
FROM routes r1
INNER JOIN routes r2
  ON r1.source_airport_id = r2.destination_airport_id
 AND r1.destination_airport_id = r2.source_airport_id
 AND r1.route_id < r2.route_id
INNER JOIN airports src ON r1.source_airport_id = src.airport_id
INNER JOIN airports dst ON r1.destination_airport_id = dst.airport_id;

-- 6. NESTED SUBQUERY (IN): Passengers who booked Business or First Class flights
SELECT p.passenger_id, CONCAT(p.first_name, ' ', p.last_name) AS full_name, p.frequent_flyer_no
FROM passengers p
WHERE p.passenger_id IN (
  SELECT b.passenger_id
  FROM bookings b
  WHERE b.cabin_class IN ('business', 'first')
    AND b.booking_status IN ('Confirmed', 'Completed')
);

-- 7. CORRELATED SUBQUERY: Flights whose base fare is above their airline's average base fare
SELECT f.flight_id, f.flight_number, al.airline_name, f.base_fare
FROM flights f
INNER JOIN airlines al ON f.airline_id = al.airline_id
WHERE f.base_fare > (
  SELECT AVG(f2.base_fare)
  FROM flights f2
  WHERE f2.airline_id = f.airline_id
)
ORDER BY f.base_fare DESC;

-- 8. EXISTS SUBQUERY: Airports that currently have at least one Scheduled outbound flight
SELECT a.airport_id, a.iata_code, a.airport_name, a.city
FROM airports a
WHERE EXISTS (
  SELECT 1
  FROM routes r
  INNER JOIN flights f ON r.route_id = f.route_id
  WHERE r.source_airport_id = a.airport_id
    AND f.status = 'Scheduled'
);
