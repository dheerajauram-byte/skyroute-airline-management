-- ============================================================================
-- SKYROUTE - DATABASE TRIGGERS (Auditing, Invariants & Notifications)
-- ============================================================================
USE skyroute_airline_db;

DELIMITER $$

-- 1. Validate Flight Schedule & Fare Before Insert
DROP TRIGGER IF EXISTS trg_flights_before_insert_validate$$
CREATE TRIGGER trg_flights_before_insert_validate
BEFORE INSERT ON flights
FOR EACH ROW
BEGIN
  IF NEW.arrival_time <= NEW.departure_time THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Arrival time must be strictly after departure time.';
  END IF;
  IF NEW.base_fare <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Base fare must be greater than zero.';
  END IF;
END$$

-- 2. Audit Booking Creation & Notify Passenger
DROP TRIGGER IF EXISTS trg_bookings_after_insert_notify$$
CREATE TRIGGER trg_bookings_after_insert_notify
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
  DECLARE v_user_id INT;
  DECLARE v_flight_num VARCHAR(12);

  SELECT user_id INTO v_user_id FROM passengers WHERE passenger_id = NEW.passenger_id;
  SELECT flight_number INTO v_flight_num FROM flights WHERE flight_id = NEW.flight_id;

  IF v_user_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, booking_id, title, message, type)
    VALUES (
      v_user_id,
      NEW.booking_id,
      CONCAT('Reservation Created (PNR: ', NEW.pnr, ')'),
      CONCAT('Your booking for flight ', COALESCE(v_flight_num, ''), ' is ', NEW.booking_status, '. Complete payment to issue your e-ticket.'),
      'booking'
    );
  END IF;
END$$

-- 3. Record Payment Status Updates & Notify Passenger
DROP TRIGGER IF EXISTS trg_payments_after_update_status$$
CREATE TRIGGER trg_payments_after_update_status
AFTER UPDATE ON payments
FOR EACH ROW
BEGIN
  DECLARE v_user_id INT;
  DECLARE v_pnr VARCHAR(10);

  IF OLD.payment_status <> NEW.payment_status THEN
    SELECT p.user_id, b.pnr
    INTO v_user_id, v_pnr
    FROM bookings b
    INNER JOIN passengers p ON b.passenger_id = p.passenger_id
    WHERE b.booking_id = NEW.booking_id;

    INSERT INTO admin_activity_logs (admin_user_id, action, entity_type, entity_id, details)
    VALUES (
      NULL,
      'PAYMENT_STATUS_CHANGED',
      'payments',
      CAST(NEW.payment_id AS CHAR),
      JSON_OBJECT(
        'booking_id', NEW.booking_id,
        'pnr', v_pnr,
        'old_status', OLD.payment_status,
        'new_status', NEW.payment_status,
        'amount', NEW.amount
      )
    );

    IF v_user_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, booking_id, title, message, type)
      VALUES (
        v_user_id,
        NEW.booking_id,
        CONCAT('Payment ', NEW.payment_status, ' - ', v_pnr),
        CONCAT('Payment reference ', NEW.transaction_ref, ' for INR ', NEW.amount, ' changed to ', NEW.payment_status, '.'),
        'payment'
      );
    END IF;
  END IF;
END$$

-- 4. Record Flight Status Updates & Alert Confirmed Passengers
DROP TRIGGER IF EXISTS trg_flights_after_update_status$$
CREATE TRIGGER trg_flights_after_update_status
AFTER UPDATE ON flights
FOR EACH ROW
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO admin_activity_logs (admin_user_id, action, entity_type, entity_id, details)
    VALUES (
      NULL,
      'FLIGHT_STATUS_UPDATED',
      'flights',
      CAST(NEW.flight_id AS CHAR),
      JSON_OBJECT(
        'flight_number', NEW.flight_number,
        'old_status', OLD.status,
        'new_status', NEW.status
      )
    );

    INSERT INTO notifications (user_id, booking_id, title, message, type)
    SELECT
      p.user_id,
      b.booking_id,
      CONCAT('Flight ', NEW.flight_number, ' Status: ', NEW.status),
      CONCAT('Your scheduled flight ', NEW.flight_number, ' (PNR: ', b.pnr, ') status updated from ', OLD.status, ' to ', NEW.status, '.'),
      'flight_update'
    FROM bookings b
    INNER JOIN passengers p ON b.passenger_id = p.passenger_id
    WHERE b.flight_id = NEW.flight_id
      AND b.booking_status = 'Confirmed';
  END IF;
END$$

-- 5. Maintain Cancellation Audit Trail & Notify Passenger
DROP TRIGGER IF EXISTS trg_cancellations_after_insert_audit$$
CREATE TRIGGER trg_cancellations_after_insert_audit
AFTER INSERT ON cancellations
FOR EACH ROW
BEGIN
  DECLARE v_user_id INT;
  DECLARE v_pnr VARCHAR(10);

  SELECT p.user_id, b.pnr
  INTO v_user_id, v_pnr
  FROM bookings b
  INNER JOIN passengers p ON b.passenger_id = p.passenger_id
  WHERE b.booking_id = NEW.booking_id;

  INSERT INTO admin_activity_logs (admin_user_id, action, entity_type, entity_id, details)
  VALUES (
    NEW.cancelled_by_user_id,
    'BOOKING_CANCELLED',
    'cancellations',
    CAST(NEW.cancellation_id AS CHAR),
    JSON_OBJECT(
      'booking_id', NEW.booking_id,
      'pnr', v_pnr,
      'reason', NEW.cancellation_reason,
      'cancellation_fee', NEW.cancellation_fee,
      'refund_percentage', NEW.refund_percentage
    )
  );

  IF v_user_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, booking_id, title, message, type)
    VALUES (
      v_user_id,
      NEW.booking_id,
      CONCAT('Booking Cancelled (PNR: ', v_pnr, ')'),
      CONCAT('Booking ', v_pnr, ' has been cancelled. Refund policy applied: ', NEW.refund_percentage, '%.'),
      'cancellation'
    );
  END IF;
END$$

DELIMITER ;
