-- ============================================================================
-- SKYROUTE - AIRLINE MANAGEMENT SYSTEM
-- Database: skyroute_airline_db (MySQL 8.0+ / 3NF Normalized Relational Schema)
-- ============================================================================

DROP DATABASE IF EXISTS skyroute_airline_db;
CREATE DATABASE skyroute_airline_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skyroute_airline_db;

-- ----------------------------------------------------------------------------
-- 1. USERS (Authentication & Role-Based Access Control)
-- ----------------------------------------------------------------------------
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('passenger', 'admin') NOT NULL DEFAULT 'passenger',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. PASSENGERS (1:1 Extension of Passenger User Accounts)
-- ----------------------------------------------------------------------------
CREATE TABLE passengers (
  passenger_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  date_of_birth DATE NULL,
  gender ENUM('Male', 'Female', 'Other', 'Prefer not to say') NULL,
  passport_number VARCHAR(30) NULL,
  nationality VARCHAR(80) NOT NULL DEFAULT 'Indian',
  address VARCHAR(255) NULL,
  city VARCHAR(100) NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  frequent_flyer_no VARCHAR(20) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_passengers_user UNIQUE (user_id),
  CONSTRAINT uq_passengers_passport UNIQUE (passport_number),
  CONSTRAINT uq_passengers_ffn UNIQUE (frequent_flyer_no),
  CONSTRAINT fk_passengers_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. AIRLINES
-- ----------------------------------------------------------------------------
CREATE TABLE airlines (
  airline_id INT AUTO_INCREMENT PRIMARY KEY,
  airline_name VARCHAR(120) NOT NULL,
  iata_code CHAR(2) NOT NULL,
  icao_code CHAR(3) NOT NULL,
  country VARCHAR(80) NOT NULL,
  contact_email VARCHAR(150) NULL,
  contact_phone VARCHAR(30) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_airlines_iata UNIQUE (iata_code),
  CONSTRAINT uq_airlines_icao UNIQUE (icao_code)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. AIRPORTS
-- ----------------------------------------------------------------------------
CREATE TABLE airports (
  airport_id INT AUTO_INCREMENT PRIMARY KEY,
  airport_name VARCHAR(180) NOT NULL,
  iata_code CHAR(3) NOT NULL,
  city VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Kolkata',
  terminal_info VARCHAR(255) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_airports_iata UNIQUE (iata_code)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. AIRCRAFT
-- ----------------------------------------------------------------------------
CREATE TABLE aircraft (
  aircraft_id INT AUTO_INCREMENT PRIMARY KEY,
  airline_id INT NOT NULL,
  registration_number VARCHAR(20) NOT NULL,
  model VARCHAR(80) NOT NULL,
  manufacturer VARCHAR(80) NOT NULL,
  total_seats INT NOT NULL,
  economy_seats INT NOT NULL DEFAULT 0,
  business_seats INT NOT NULL DEFAULT 0,
  first_class_seats INT NOT NULL DEFAULT 0,
  seat_layout_config JSON NULL,
  status ENUM('active', 'maintenance', 'retired') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_aircraft_reg UNIQUE (registration_number),
  CONSTRAINT chk_aircraft_total CHECK (total_seats > 0),
  CONSTRAINT chk_aircraft_counts CHECK (
    economy_seats >= 0 AND business_seats >= 0 AND first_class_seats >= 0
    AND total_seats = economy_seats + business_seats + first_class_seats
  ),
  CONSTRAINT fk_aircraft_airline FOREIGN KEY (airline_id)
    REFERENCES airlines (airline_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. AIRCRAFT SEATS (Physical Seat Map Template per Aircraft)
-- ----------------------------------------------------------------------------
CREATE TABLE aircraft_seats (
  aircraft_seat_id INT AUTO_INCREMENT PRIMARY KEY,
  aircraft_id INT NOT NULL,
  seat_number VARCHAR(6) NOT NULL,
  cabin_class ENUM('economy', 'business', 'first') NOT NULL,
  seat_type ENUM('window', 'middle', 'aisle') NOT NULL,
  row_num INT NOT NULL,
  col_letter CHAR(1) NOT NULL,
  price_multiplier DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  is_exit_row BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT uq_aircraft_seat UNIQUE (aircraft_id, seat_number),
  CONSTRAINT chk_seat_row CHECK (row_num > 0),
  CONSTRAINT chk_seat_mult CHECK (price_multiplier > 0),
  CONSTRAINT fk_aircraft_seats_aircraft FOREIGN KEY (aircraft_id)
    REFERENCES aircraft (aircraft_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. ROUTES (Normalized City-Pair Flight Corridors)
-- ----------------------------------------------------------------------------
CREATE TABLE routes (
  route_id INT AUTO_INCREMENT PRIMARY KEY,
  source_airport_id INT NOT NULL,
  destination_airport_id INT NOT NULL,
  distance_km INT NOT NULL,
  estimated_duration_mins INT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_route_diff_airports CHECK (source_airport_id <> destination_airport_id),
  CONSTRAINT chk_route_distance CHECK (distance_km > 0),
  CONSTRAINT chk_route_duration CHECK (estimated_duration_mins > 0),
  CONSTRAINT uq_route_airports UNIQUE (source_airport_id, destination_airport_id),
  CONSTRAINT fk_routes_source FOREIGN KEY (source_airport_id)
    REFERENCES airports (airport_id) ON DELETE RESTRICT,
  CONSTRAINT fk_routes_dest FOREIGN KEY (destination_airport_id)
    REFERENCES airports (airport_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. FLIGHTS (Scheduled Demo Flight Instances)
-- ----------------------------------------------------------------------------
CREATE TABLE flights (
  flight_id INT AUTO_INCREMENT PRIMARY KEY,
  flight_number VARCHAR(12) NOT NULL,
  airline_id INT NOT NULL,
  aircraft_id INT NOT NULL,
  route_id INT NOT NULL,
  departure_time DATETIME NOT NULL,
  arrival_time DATETIME NOT NULL,
  duration_mins INT NOT NULL,
  economy_capacity INT NOT NULL DEFAULT 0,
  business_capacity INT NOT NULL DEFAULT 0,
  first_class_capacity INT NOT NULL DEFAULT 0,
  base_fare DECIMAL(10,2) NOT NULL,
  business_fare_multiplier DECIMAL(4,2) NOT NULL DEFAULT 1.85,
  first_fare_multiplier DECIMAL(4,2) NOT NULL DEFAULT 3.10,
  status ENUM('Scheduled', 'Boarding', 'Departed', 'Landed', 'Delayed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
  gate_number VARCHAR(10) NULL,
  terminal VARCHAR(20) NULL,
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_flight_num_dep UNIQUE (flight_number, departure_time),
  CONSTRAINT chk_flight_times CHECK (arrival_time > departure_time),
  CONSTRAINT chk_flight_duration CHECK (duration_mins > 0),
  CONSTRAINT chk_flight_fare CHECK (base_fare > 0),
  CONSTRAINT chk_flight_caps CHECK (
    economy_capacity >= 0 AND business_capacity >= 0 AND first_class_capacity >= 0
  ),
  CONSTRAINT fk_flights_airline FOREIGN KEY (airline_id)
    REFERENCES airlines (airline_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_flights_aircraft FOREIGN KEY (aircraft_id)
    REFERENCES aircraft (aircraft_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_flights_route FOREIGN KEY (route_id)
    REFERENCES routes (route_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. FLIGHT SEAT INVENTORY (Per-Flight Seat Availability & Pricing)
-- ----------------------------------------------------------------------------
CREATE TABLE flight_seat_inventory (
  inventory_id INT AUTO_INCREMENT PRIMARY KEY,
  flight_id INT NOT NULL,
  aircraft_seat_id INT NOT NULL,
  cabin_class ENUM('economy', 'business', 'first') NOT NULL,
  seat_price DECIMAL(10,2) NOT NULL,
  status ENUM('available', 'locked', 'reserved', 'blocked') NOT NULL DEFAULT 'available',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_flight_seat_inv UNIQUE (flight_id, aircraft_seat_id),
  CONSTRAINT chk_inv_price CHECK (seat_price > 0),
  CONSTRAINT fk_inv_flight FOREIGN KEY (flight_id)
    REFERENCES flights (flight_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_inv_aircraft_seat FOREIGN KEY (aircraft_seat_id)
    REFERENCES aircraft_seats (aircraft_seat_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. CANCELLATION POLICIES (Configurable Refund Rules)
-- ----------------------------------------------------------------------------
CREATE TABLE cancellation_policies (
  policy_id INT AUTO_INCREMENT PRIMARY KEY,
  policy_name VARCHAR(80) NOT NULL,
  min_hours_before_departure INT NOT NULL,
  refund_percentage DECIMAL(5,2) NOT NULL,
  flat_cancellation_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_policy_hours CHECK (min_hours_before_departure >= 0),
  CONSTRAINT chk_policy_pct CHECK (refund_percentage >= 0 AND refund_percentage <= 100),
  CONSTRAINT chk_policy_fee CHECK (flat_cancellation_fee >= 0)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. BOOKINGS (Reservation Header)
-- ----------------------------------------------------------------------------
CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  pnr VARCHAR(10) NOT NULL,
  trip_group_ref VARCHAR(16) NULL,
  passenger_id INT NOT NULL,
  flight_id INT NOT NULL,
  linked_booking_id INT NULL,
  trip_type ENUM('one_way', 'round_trip') NOT NULL DEFAULT 'one_way',
  cabin_class ENUM('economy', 'business', 'first') NOT NULL DEFAULT 'economy',
  booking_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  num_passengers INT NOT NULL,
  subtotal_amount DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL,
  booking_status ENUM('Pending', 'Confirmed', 'Cancelled', 'Completed') NOT NULL DEFAULT 'Pending',
  payment_status ENUM('Pending', 'Successful', 'Failed', 'Refunded') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_bookings_pnr UNIQUE (pnr),
  CONSTRAINT chk_booking_pax CHECK (num_passengers > 0 AND num_passengers <= 9),
  CONSTRAINT chk_booking_amounts CHECK (
    subtotal_amount >= 0 AND discount_amount >= 0 AND tax_amount >= 0 AND total_amount >= 0
  ),
  CONSTRAINT fk_bookings_passenger FOREIGN KEY (passenger_id)
    REFERENCES passengers (passenger_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_flight FOREIGN KEY (flight_id)
    REFERENCES flights (flight_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_linked FOREIGN KEY (linked_booking_id)
    REFERENCES bookings (booking_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 12. BOOKING PASSENGERS (Traveler Manifest per Booking)
-- ----------------------------------------------------------------------------
CREATE TABLE booking_passengers (
  booking_passenger_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  age INT NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  id_type ENUM('Passport', 'Aadhaar', 'PAN', 'Driving License', 'National ID') NOT NULL DEFAULT 'Passport',
  id_number VARCHAR(40) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT chk_bp_age CHECK (age >= 0 AND age <= 120),
  CONSTRAINT fk_bp_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 13. BOOKING SEATS (Junction + Active Reservation Lock Constraint)
-- ----------------------------------------------------------------------------
CREATE TABLE booking_seats (
  booking_seat_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  flight_id INT NOT NULL,
  inventory_id INT NOT NULL,
  booking_passenger_id INT NOT NULL,
  seat_number VARCHAR(6) NOT NULL,
  cabin_class ENUM('economy', 'business', 'first') NOT NULL,
  seat_fare DECIMAL(10,2) NOT NULL,
  -- active_lock = 1 for active reservations, NULL when cancelled/released
  -- Allows preserving historical rows while enforcing unique active seat per flight
  active_lock TINYINT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_active_flight_seat UNIQUE (flight_id, inventory_id, active_lock),
  CONSTRAINT chk_bs_fare CHECK (seat_fare >= 0),
  CONSTRAINT fk_bs_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bs_flight FOREIGN KEY (flight_id)
    REFERENCES flights (flight_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bs_inventory FOREIGN KEY (inventory_id)
    REFERENCES flight_seat_inventory (inventory_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bs_passenger FOREIGN KEY (booking_passenger_id)
    REFERENCES booking_passengers (booking_passenger_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 14. PAYMENTS (Simulated Academic Payment Ledger)
-- ----------------------------------------------------------------------------
CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  transaction_ref VARCHAR(40) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('UPI', 'Credit Card', 'Debit Card', 'Net Banking') NOT NULL,
  payment_status ENUM('Pending', 'Successful', 'Failed', 'Refunded') NOT NULL DEFAULT 'Pending',
  masked_account_info VARCHAR(64) NULL,
  payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  gateway_response VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_payments_txref UNIQUE (transaction_ref),
  CONSTRAINT chk_payments_amt CHECK (amount >= 0),
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 15. CANCELLATIONS (Historical Booking Cancellation Records)
-- ----------------------------------------------------------------------------
CREATE TABLE cancellations (
  cancellation_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  cancelled_by_user_id INT NOT NULL,
  cancellation_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancellation_reason VARCHAR(255) NOT NULL,
  hours_before_departure DECIMAL(8,2) NOT NULL,
  cancellation_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  refund_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  cancellation_status ENUM('Requested', 'Approved', 'Rejected', 'Processed') NOT NULL DEFAULT 'Processed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_cancel_booking UNIQUE (booking_id),
  CONSTRAINT chk_cancel_fee CHECK (cancellation_fee >= 0),
  CONSTRAINT chk_cancel_pct CHECK (refund_percentage >= 0 AND refund_percentage <= 100),
  CONSTRAINT fk_cancel_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_cancel_user FOREIGN KEY (cancelled_by_user_id)
    REFERENCES users (user_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 16. REFUNDS (Refund Ledger Linked to Cancellations & Payments)
-- ----------------------------------------------------------------------------
CREATE TABLE refunds (
  refund_id INT AUTO_INCREMENT PRIMARY KEY,
  cancellation_id INT NOT NULL,
  payment_id INT NULL,
  booking_id INT NOT NULL,
  refund_amount DECIMAL(10,2) NOT NULL,
  refund_status ENUM('Pending', 'Processed', 'Failed') NOT NULL DEFAULT 'Processed',
  refund_transaction_ref VARCHAR(40) NOT NULL,
  refund_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_refund_cancel UNIQUE (cancellation_id),
  CONSTRAINT uq_refund_txref UNIQUE (refund_transaction_ref),
  CONSTRAINT chk_refund_amt CHECK (refund_amount >= 0),
  CONSTRAINT fk_refund_cancel FOREIGN KEY (cancellation_id)
    REFERENCES cancellations (cancellation_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_refund_payment FOREIGN KEY (payment_id)
    REFERENCES payments (payment_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_refund_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 17. PROMOTIONAL OFFERS
-- ----------------------------------------------------------------------------
CREATE TABLE promotional_offers (
  offer_id INT AUTO_INCREMENT PRIMARY KEY,
  promo_code VARCHAR(30) NOT NULL,
  title VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  discount_type ENUM('percentage', 'flat') NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL,
  min_booking_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  max_discount DECIMAL(10,2) NULL,
  valid_from DATETIME NOT NULL,
  valid_until DATETIME NOT NULL,
  usage_limit INT NOT NULL DEFAULT 100,
  used_count INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_promo_code UNIQUE (promo_code),
  CONSTRAINT chk_offer_val CHECK (discount_value > 0),
  CONSTRAINT chk_offer_dates CHECK (valid_until > valid_from),
  CONSTRAINT chk_offer_usage CHECK (used_count >= 0 AND usage_limit > 0)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 18. BOOKING OFFERS (M:N Junction Between Bookings and Promotional Offers)
-- ----------------------------------------------------------------------------
CREATE TABLE booking_offers (
  booking_offer_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  offer_id INT NOT NULL,
  discount_applied DECIMAL(10,2) NOT NULL,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_booking_offer UNIQUE (booking_id, offer_id),
  CONSTRAINT chk_bo_discount CHECK (discount_applied >= 0),
  CONSTRAINT fk_bo_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bo_offer FOREIGN KEY (offer_id)
    REFERENCES promotional_offers (offer_id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 19. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  booking_id INT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('booking', 'payment', 'cancellation', 'flight_update', 'promo', 'system') NOT NULL DEFAULT 'system',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id)
    REFERENCES users (user_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_notif_booking FOREIGN KEY (booking_id)
    REFERENCES bookings (booking_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 20. ADMIN ACTIVITY LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE admin_activity_logs (
  log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  admin_user_id INT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  entity_id VARCHAR(60) NULL,
  details JSON NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_logs_admin FOREIGN KEY (admin_user_id)
    REFERENCES users (user_id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;
