-- ============================================================================
-- SKYROUTE - STORED PROCEDURES (Transactions, Locking & Business Logic)
-- ============================================================================
USE skyroute_airline_db;

DELIMITER $$

-- ----------------------------------------------------------------------------
-- 1. Generate Seat Inventory for a Flight from Aircraft Seat Template
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_generate_flight_seat_inventory$$
CREATE PROCEDURE sp_generate_flight_seat_inventory(IN p_flight_id INT)
BEGIN
  INSERT INTO flight_seat_inventory (flight_id, aircraft_seat_id, cabin_class, seat_price, status)
  SELECT
    f.flight_id,
    s.aircraft_seat_id,
    s.cabin_class,
    ROUND(
      f.base_fare *
      CASE s.cabin_class
        WHEN 'business' THEN f.business_fare_multiplier
        WHEN 'first' THEN f.first_fare_multiplier
        ELSE 1.00
      END * s.price_multiplier,
      2
    ) AS seat_price,
    'available'
  FROM flights f
  INNER JOIN aircraft_seats s ON f.aircraft_id = s.aircraft_id
  WHERE f.flight_id = p_flight_id
    AND NOT EXISTS (
      SELECT 1 FROM flight_seat_inventory fsi
      WHERE fsi.flight_id = f.flight_id AND fsi.aircraft_seat_id = s.aircraft_seat_id
    );
END$$

-- ----------------------------------------------------------------------------
-- 2. Search Available Flights
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_search_available_flights$$
CREATE PROCEDURE sp_search_available_flights(
  IN p_source_code VARCHAR(10),
  IN p_dest_code VARCHAR(10),
  IN p_departure_date DATE,
  IN p_cabin_class VARCHAR(20),
  IN p_passengers INT,
  IN p_airline_id INT,
  IN p_sort_by VARCHAR(20)
)
BEGIN
  SELECT
    v.*,
    CASE
      WHEN p_cabin_class = 'business' THEN v.business_fare
      WHEN p_cabin_class = 'first' THEN v.first_class_fare
      ELSE v.base_fare
    END AS display_fare,
    CASE
      WHEN p_cabin_class = 'business' THEN v.available_business
      WHEN p_cabin_class = 'first' THEN v.available_first
      ELSE v.available_economy
    END AS cabin_available_seats
  FROM available_flights_view v
  WHERE v.flight_status IN ('Scheduled', 'Boarding', 'Delayed')
    AND (p_source_code IS NULL OR p_source_code = '' OR UPPER(v.source_code) = UPPER(p_source_code) OR LOWER(v.source_city) LIKE CONCAT('%', LOWER(p_source_code), '%'))
    AND (p_dest_code IS NULL OR p_dest_code = '' OR UPPER(v.destination_code) = UPPER(p_dest_code) OR LOWER(v.destination_city) LIKE CONCAT('%', LOWER(p_dest_code), '%'))
    AND (p_departure_date IS NULL OR DATE(v.departure_time) = p_departure_date)
    AND (p_airline_id IS NULL OR p_airline_id = 0 OR v.airline_id = p_airline_id)
    AND (
      CASE
        WHEN p_cabin_class = 'business' THEN v.available_business
        WHEN p_cabin_class = 'first' THEN v.available_first
        ELSE v.available_economy
      END
    ) >= COALESCE(p_passengers, 1)
  ORDER BY
    CASE WHEN p_sort_by = 'fare_asc' THEN
      CASE WHEN p_cabin_class = 'business' THEN v.business_fare WHEN p_cabin_class = 'first' THEN v.first_class_fare ELSE v.base_fare END
    END ASC,
    CASE WHEN p_sort_by = 'fare_desc' THEN
      CASE WHEN p_cabin_class = 'business' THEN v.business_fare WHEN p_cabin_class = 'first' THEN v.first_class_fare ELSE v.base_fare END
    END DESC,
    CASE WHEN p_sort_by = 'duration_asc' THEN v.duration_mins END ASC,
    v.departure_time ASC;
END$$

-- ----------------------------------------------------------------------------
-- 3. Transactional Booking Creation with Row-Level Locking
--    Expects JSON arrays for passengers and inventory_ids
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_create_booking_reservation$$
CREATE PROCEDURE sp_create_booking_reservation(
  IN p_pnr VARCHAR(10),
  IN p_trip_group_ref VARCHAR(16),
  IN p_passenger_id INT,
  IN p_flight_id INT,
  IN p_linked_booking_id INT,
  IN p_trip_type VARCHAR(20),
  IN p_cabin_class VARCHAR(20),
  IN p_inventory_ids_json JSON,
  IN p_passengers_json JSON,
  IN p_promo_code VARCHAR(30),
  OUT p_booking_id INT,
  OUT p_total_amount DECIMAL(10,2)
)
BEGIN
  DECLARE v_pax_count INT DEFAULT 0;
  DECLARE v_seat_count INT DEFAULT 0;
  DECLARE v_avail_count INT DEFAULT 0;
  DECLARE v_flight_status VARCHAR(20);
  DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0.00;
  DECLARE v_discount DECIMAL(10,2) DEFAULT 0.00;
  DECLARE v_tax DECIMAL(10,2) DEFAULT 0.00;
  DECLARE v_offer_id INT DEFAULT NULL;
  DECLARE v_discount_type VARCHAR(20);
  DECLARE v_discount_value DECIMAL(10,2);
  DECLARE v_min_amt DECIMAL(10,2);
  DECLARE v_max_disc DECIMAL(10,2);
  DECLARE v_idx INT DEFAULT 0;
  DECLARE v_inv_id INT;
  DECLARE v_seat_num VARCHAR(6);
  DECLARE v_seat_cabin VARCHAR(20);
  DECLARE v_seat_price DECIMAL(10,2);
  DECLARE v_bp_id INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  SET v_pax_count = JSON_LENGTH(p_passengers_json);
  SET v_seat_count = JSON_LENGTH(p_inventory_ids_json);

  IF v_pax_count IS NULL OR v_pax_count <= 0 OR v_pax_count <> v_seat_count THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Passenger count must match selected seat count.';
  END IF;

  START TRANSACTION;

  -- Lock flight row & verify status
  SELECT status INTO v_flight_status
  FROM flights
  WHERE flight_id = p_flight_id
  FOR UPDATE;

  IF v_flight_status IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Selected flight does not exist.';
  END IF;

  IF v_flight_status IN ('Cancelled', 'Departed', 'Landed') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Selected flight is no longer open for booking.';
  END IF;

  -- Lock requested seat inventory rows and verify all are available
  SELECT COUNT(*), COALESCE(SUM(fsi.seat_price), 0.00)
  INTO v_avail_count, v_subtotal
  FROM flight_seat_inventory fsi
  WHERE fsi.flight_id = p_flight_id
    AND fsi.status = 'available'
    AND fsi.inventory_id IN (
      SELECT jt.inv_id
      FROM JSON_TABLE(
        p_inventory_ids_json,
        '$[*]' COLUMNS (inv_id INT PATH '$')
      ) AS jt
    )
  FOR UPDATE;

  IF v_avail_count <> v_seat_count THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'One or more selected seats are already reserved or unavailable.';
  END IF;

  -- Optional Promo Code validation & discount calculation
  IF p_promo_code IS NOT NULL AND p_promo_code <> '' THEN
    SELECT offer_id, discount_type, discount_value, min_booking_amount, max_discount
    INTO v_offer_id, v_discount_type, v_discount_value, v_min_amt, v_max_disc
    FROM promotional_offers
    WHERE UPPER(promo_code) = UPPER(p_promo_code)
      AND is_active = TRUE
      AND NOW() BETWEEN valid_from AND valid_until
      AND used_count < usage_limit
    FOR UPDATE;

    IF v_offer_id IS NOT NULL AND v_subtotal >= v_min_amt THEN
      IF v_discount_type = 'percentage' THEN
        SET v_discount = ROUND(v_subtotal * (v_discount_value / 100.0), 2);
        IF v_max_disc IS NOT NULL AND v_discount > v_max_disc THEN
          SET v_discount = v_max_disc;
        END IF;
      ELSE
        SET v_discount = LEAST(v_discount_value, v_subtotal);
      END IF;
    END IF;
  END IF;

  SET v_tax = ROUND((v_subtotal - v_discount) * 0.12, 2); -- 12% aviation GST & airport charges
  SET p_total_amount = ROUND((v_subtotal - v_discount) + v_tax, 2);

  -- Insert Booking Header
  INSERT INTO bookings (
    pnr, trip_group_ref, passenger_id, flight_id, linked_booking_id,
    trip_type, cabin_class, num_passengers,
    subtotal_amount, discount_amount, tax_amount, total_amount,
    booking_status, payment_status
  ) VALUES (
    p_pnr, p_trip_group_ref, p_passenger_id, p_flight_id, p_linked_booking_id,
    p_trip_type, p_cabin_class, v_pax_count,
    v_subtotal, v_discount, v_tax, p_total_amount,
    'Pending', 'Pending'
  );

  SET p_booking_id = LAST_INSERT_ID();

  -- Record Promo usage if applied
  IF v_offer_id IS NOT NULL AND v_discount > 0 THEN
    INSERT INTO booking_offers (booking_id, offer_id, discount_applied)
    VALUES (p_booking_id, v_offer_id, v_discount);

    UPDATE promotional_offers
    SET used_count = used_count + 1
    WHERE offer_id = v_offer_id;
  END IF;

  -- Insert Travelers and Reserve Each Seat
  WHILE v_idx < v_pax_count DO
    SET v_inv_id = CAST(JSON_UNQUOTE(JSON_EXTRACT(p_inventory_ids_json, CONCAT('$[', v_idx, ']'))) AS UNSIGNED);

    SELECT s.seat_number, fsi.cabin_class, fsi.seat_price
    INTO v_seat_num, v_seat_cabin, v_seat_price
    FROM flight_seat_inventory fsi
    INNER JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id
    WHERE fsi.inventory_id = v_inv_id AND fsi.flight_id = p_flight_id;

    INSERT INTO booking_passengers (
      booking_id, full_name, age, gender, id_type, id_number, is_primary
    ) VALUES (
      p_booking_id,
      JSON_UNQUOTE(JSON_EXTRACT(p_passengers_json, CONCAT('$[', v_idx, '].full_name'))),
      CAST(JSON_UNQUOTE(JSON_EXTRACT(p_passengers_json, CONCAT('$[', v_idx, '].age'))) AS UNSIGNED),
      JSON_UNQUOTE(JSON_EXTRACT(p_passengers_json, CONCAT('$[', v_idx, '].gender'))),
      COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_passengers_json, CONCAT('$[', v_idx, '].id_type'))), 'Passport'),
      JSON_UNQUOTE(JSON_EXTRACT(p_passengers_json, CONCAT('$[', v_idx, '].id_number'))),
      IF(v_idx = 0, TRUE, FALSE)
    );

    SET v_bp_id = LAST_INSERT_ID();

    INSERT INTO booking_seats (
      booking_id, flight_id, inventory_id, booking_passenger_id,
      seat_number, cabin_class, seat_fare, active_lock
    ) VALUES (
      p_booking_id, p_flight_id, v_inv_id, v_bp_id,
      v_seat_num, v_seat_cabin, v_seat_price, 1
    );

    UPDATE flight_seat_inventory
    SET status = 'reserved'
    WHERE inventory_id = v_inv_id;

    SET v_idx = v_idx + 1;
  END WHILE;

  COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- 4. Transactional Booking Cancellation & Refund Procedure
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_cancel_booking$$
CREATE PROCEDURE sp_cancel_booking(
  IN p_booking_id INT,
  IN p_cancelled_by_user_id INT,
  IN p_reason VARCHAR(255),
  IN p_refund_tx_ref VARCHAR(40),
  OUT p_refund_amount DECIMAL(10,2),
  OUT p_cancellation_fee DECIMAL(10,2)
)
BEGIN
  DECLARE v_booking_status VARCHAR(20);
  DECLARE v_payment_status VARCHAR(20);
  DECLARE v_total_amount DECIMAL(10,2);
  DECLARE v_departure_time DATETIME;
  DECLARE v_hours_before DECIMAL(8,2);
  DECLARE v_refund_pct DECIMAL(5,2) DEFAULT 0.00;
  DECLARE v_flat_fee DECIMAL(10,2) DEFAULT 0.00;
  DECLARE v_payment_id INT DEFAULT NULL;
  DECLARE v_cancel_id INT;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT b.booking_status, b.payment_status, b.total_amount, f.departure_time
  INTO v_booking_status, v_payment_status, v_total_amount, v_departure_time
  FROM bookings b
  INNER JOIN flights f ON b.flight_id = f.flight_id
  WHERE b.booking_id = p_booking_id
  FOR UPDATE;

  IF v_booking_status IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Booking not found.';
  END IF;

  IF v_booking_status IN ('Cancelled', 'Completed') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Booking is already cancelled or completed.';
  END IF;

  SET v_hours_before = ROUND(TIMESTAMPDIFF(MINUTE, NOW(), v_departure_time) / 60.0, 2);

  IF v_hours_before < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot cancel a booking after scheduled departure.';
  END IF;

  -- Evaluate configurable cancellation policy tier
  SELECT refund_percentage, flat_cancellation_fee
  INTO v_refund_pct, v_flat_fee
  FROM cancellation_policies
  WHERE is_active = TRUE
    AND min_hours_before_departure <= v_hours_before
  ORDER BY min_hours_before_departure DESC
  LIMIT 1;

  IF v_refund_pct IS NULL THEN
    SET v_refund_pct = 0.00;
    SET v_flat_fee = v_total_amount;
  END IF;

  IF v_payment_status = 'Successful' THEN
    SET p_refund_amount = GREATEST(0.00, ROUND((v_total_amount * (v_refund_pct / 100.0)) - v_flat_fee, 2));
    SET p_cancellation_fee = GREATEST(0.00, ROUND(v_total_amount - p_refund_amount, 2));
  ELSE
    SET p_refund_amount = 0.00;
    SET p_cancellation_fee = 0.00;
  END IF;

  -- Update booking status without deleting history
  UPDATE bookings
  SET booking_status = 'Cancelled',
      payment_status = IF(v_payment_status = 'Successful' AND p_refund_amount > 0, 'Refunded', v_payment_status)
  WHERE booking_id = p_booking_id;

  -- Release seats back to inventory & deactivate lock while preserving history
  UPDATE flight_seat_inventory fsi
  INNER JOIN booking_seats bs ON fsi.inventory_id = bs.inventory_id
  SET fsi.status = 'available'
  WHERE bs.booking_id = p_booking_id AND bs.active_lock = 1;

  UPDATE booking_seats
  SET active_lock = NULL
  WHERE booking_id = p_booking_id;

  -- Record cancellation
  INSERT INTO cancellations (
    booking_id, cancelled_by_user_id, cancellation_reason,
    hours_before_departure, cancellation_fee, refund_percentage, cancellation_status
  ) VALUES (
    p_booking_id, p_cancelled_by_user_id, p_reason,
    v_hours_before, p_cancellation_fee, v_refund_pct, 'Processed'
  );
  SET v_cancel_id = LAST_INSERT_ID();

  -- Record refund if payment was successful
  IF v_payment_status = 'Successful' THEN
    SELECT payment_id INTO v_payment_id
    FROM payments
    WHERE booking_id = p_booking_id AND payment_status = 'Successful'
    ORDER BY payment_date DESC
    LIMIT 1;

    IF v_payment_id IS NOT NULL AND p_refund_amount > 0 THEN
      UPDATE payments SET payment_status = 'Refunded' WHERE payment_id = v_payment_id;
    END IF;

    INSERT INTO refunds (
      cancellation_id, payment_id, booking_id,
      refund_amount, refund_status, refund_transaction_ref, notes
    ) VALUES (
      v_cancel_id, v_payment_id, p_booking_id,
      p_refund_amount, 'Processed', p_refund_tx_ref,
      CONCAT('Policy refund ', v_refund_pct, '% less fee ', p_cancellation_fee)
    );
  END IF;

  COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- 5. Passenger Booking History Procedure
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_get_passenger_booking_history$$
CREATE PROCEDURE sp_get_passenger_booking_history(IN p_passenger_id INT)
BEGIN
  SELECT *
  FROM passenger_booking_history_view
  WHERE passenger_id = p_passenger_id
  ORDER BY booking_date DESC;
END$$

-- ----------------------------------------------------------------------------
-- 6. Calculate Flight Revenue Procedure
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_calculate_flight_revenue$$
CREATE PROCEDURE sp_calculate_flight_revenue(IN p_flight_id INT)
BEGIN
  IF p_flight_id IS NULL OR p_flight_id = 0 THEN
    SELECT * FROM flight_revenue_view ORDER BY net_revenue DESC;
  ELSE
    SELECT * FROM flight_revenue_view WHERE flight_id = p_flight_id;
  END IF;
END$$

DELIMITER ;
