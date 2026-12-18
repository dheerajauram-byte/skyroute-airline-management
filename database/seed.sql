-- ============================================================================
-- SKYROUTE - REALISTIC DEMONSTRATION SEED DATA
-- All flight schedules, fares, payments, and bookings are SIMULATED DEMO DATA.
-- ============================================================================
USE skyroute_airline_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE admin_activity_logs;
TRUNCATE TABLE notifications;
TRUNCATE TABLE booking_offers;
TRUNCATE TABLE promotional_offers;
TRUNCATE TABLE refunds;
TRUNCATE TABLE cancellations;
TRUNCATE TABLE payments;
TRUNCATE TABLE booking_seats;
TRUNCATE TABLE booking_passengers;
TRUNCATE TABLE bookings;
TRUNCATE TABLE cancellation_policies;
TRUNCATE TABLE flight_seat_inventory;
TRUNCATE TABLE flights;
TRUNCATE TABLE routes;
TRUNCATE TABLE aircraft_seats;
TRUNCATE TABLE aircraft;
TRUNCATE TABLE airports;
TRUNCATE TABLE airlines;
TRUNCATE TABLE passengers;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. USERS (1 Admin + 22 Passengers)
-- Demo Admin:     admin@skyroute.demo     / Admin@123
-- Demo Passenger: aarav.sharma@skyroute.demo / Passenger@123
-- ----------------------------------------------------------------------------
INSERT INTO users (user_id, email, password_hash, role, is_active) VALUES
(1,  'admin@skyroute.demo',         '$2a$10$.7O7uqMvToJTV0RpvGLc0e4zQlKTfSOG3HmUHIXIlY70OLee8WXii', 'admin', TRUE),
(2,  'aarav.sharma@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(3,  'diya.reddy@skyroute.demo',    '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(4,  'rohan.verma@skyroute.demo',   '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(5,  'ananya.iyer@skyroute.demo',   '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(6,  'vikram.patel@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(7,  'meera.nair@skyroute.demo',    '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(8,  'kabir.singh@skyroute.demo',   '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(9,  'priya.menon@skyroute.demo',   '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(10, 'arjun.kapoor@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(11, 'sneha.kulkarni@skyroute.demo','$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(12, 'aditya.joshi@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(13, 'kavya.rao@skyroute.demo',     '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(14, 'siddharth.bose@skyroute.demo','$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(15, 'ishita.gupta@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(16, 'rahul.deshmukh@skyroute.demo','$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(17, 'nisha.agarwal@skyroute.demo', '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(18, 'karthik.subramanian@skyroute.demo','$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(19, 'pooja.chatterjee@skyroute.demo','$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(20, 'dev.malhotra@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(21, 'tanya.bhatia@skyroute.demo',  '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(22, 'nikhil.krishna@skyroute.demo','$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE),
(23, 'zoya.khan@skyroute.demo',     '$2a$10$EomWU.h7mv.MVssQn4WVn.Sx1qDLQsA2P3w1ETM9GUw6dWmn8Uphm', 'passenger', TRUE);

-- ----------------------------------------------------------------------------
-- 2. PASSENGERS (22 Profiles)
-- ----------------------------------------------------------------------------
INSERT INTO passengers (passenger_id, user_id, first_name, last_name, phone, date_of_birth, gender, passport_number, nationality, address, city, country, frequent_flyer_no) VALUES
(1,  2,  'Aarav',     'Sharma',      '+91-9848011001', '1996-04-12', 'Male',   'Z4821001', 'Indian', 'Banjara Hills Road 12',   'Hyderabad', 'India', 'SRFF100201'),
(2,  3,  'Diya',      'Reddy',       '+91-9848011002', '1998-09-21', 'Female', 'Z4821002', 'Indian', 'Jubilee Hills Plot 44',   'Hyderabad', 'India', 'SRFF100202'),
(3,  4,  'Rohan',     'Verma',       '+91-9811011003', '1993-02-15', 'Male',   'Z4821003', 'Indian', 'Vasant Vihar Block C',    'New Delhi', 'India', 'SRFF100203'),
(4,  5,  'Ananya',    'Iyer',        '+91-9840011004', '1995-11-08', 'Female', 'Z4821004', 'Indian', 'Adyar 4th Main Road',     'Chennai',   'India', 'SRFF100204'),
(5,  6,  'Vikram',    'Patel',       '+91-9825011005', '1989-07-29', 'Male',   'Z4821005', 'Indian', 'Satellite Road 18',       'Ahmedabad', 'India', 'SRFF100205'),
(6,  7,  'Meera',     'Nair',        '+91-9847011006', '1997-01-19', 'Female', 'Z4821006', 'Indian', 'Marine Drive Apt 7B',     'Kochi',     'India', 'SRFF100206'),
(7,  8,  'Kabir',     'Singh',       '+91-9820011007', '1991-06-03', 'Male',   'Z4821007', 'Indian', 'Bandra West Pali Hill',   'Mumbai',    'India', 'SRFF100207'),
(8,  9,  'Priya',     'Menon',       '+91-9880011008', '1994-12-14', 'Female', 'Z4821008', 'Indian', 'Indiranagar 100ft Rd',    'Bengaluru', 'India', 'SRFF100208'),
(9,  10, 'Arjun',     'Kapoor',      '+91-9820011009', '1990-08-25', 'Male',   'Z4821009', 'Indian', 'Powai Hiranandani 9',     'Mumbai',    'India', 'SRFF100209'),
(10, 11, 'Sneha',     'Kulkarni',    '+91-9822011010', '1999-03-17', 'Female', 'Z4821010', 'Indian', 'Kothrud Paud Road',       'Pune',      'India', 'SRFF100210'),
(11, 12, 'Aditya',    'Joshi',       '+91-9811011011', '1992-10-05', 'Male',   'Z4821011', 'Indian', 'Hauz Khas Enclave',       'New Delhi', 'India', 'SRFF100211'),
(12, 13, 'Kavya',     'Rao',         '+91-9849011012', '1997-05-22', 'Female', 'Z4821012', 'Indian', 'Gachibowli Cyber Towers', 'Hyderabad', 'India', 'SRFF100212'),
(13, 14, 'Siddharth', 'Bose',        '+91-9830011013', '1988-09-11', 'Male',   'Z4821013', 'Indian', 'Salt Lake Sector V',      'Kolkata',   'India', 'SRFF100213'),
(14, 15, 'Ishita',    'Gupta',       '+91-9810011014', '1996-11-30', 'Female', 'Z4821014', 'Indian', 'Gurugram DLF Phase 4',    'New Delhi', 'India', 'SRFF100214'),
(15, 16, 'Rahul',     'Deshmukh',    '+91-9823011015', '1994-04-02', 'Male',   'Z4821015', 'Indian', 'Koregaon Park Lane 5',    'Pune',      'India', 'SRFF100215'),
(16, 17, 'Nisha',     'Agarwal',     '+91-9845011016', '1995-07-09', 'Female', 'Z4821016', 'Indian', 'Koramangala 4th Block',   'Bengaluru', 'India', 'SRFF100216'),
(17, 18, 'Karthik',   'Subramanian', '+91-9841011017', '1991-01-27', 'Male',   'Z4821017', 'Indian', 'T. Nagar North Usman Rd', 'Chennai',   'India', 'SRFF100217'),
(18, 19, 'Pooja',     'Chatterjee',  '+91-9831011018', '1998-06-18', 'Female', 'Z4821018', 'Indian', 'Park Street South',       'Kolkata',   'India', 'SRFF100218'),
(19, 20, 'Dev',       'Malhotra',    '+91-9818011019', '1987-12-01', 'Male',   'Z4821019', 'Indian', 'Defence Colony C-14',     'New Delhi', 'India', 'SRFF100219'),
(20, 21, 'Tanya',     'Bhatia',      '+91-9876011020', '2000-02-14', 'Female', 'Z4821020', 'Indian', 'Whitefield ITPL Road',    'Bengaluru', 'India', 'SRFF100220'),
(21, 22, 'Nikhil',    'Krishna',     '+91-9848011021', '1993-08-06', 'Male',   'Z4821021', 'Indian', 'Madhapur HiTech City',    'Hyderabad', 'India', 'SRFF100221'),
(22, 23, 'Zoya',      'Khan',        '+91-9821011022', '1996-10-20', 'Female', 'Z4821022', 'Indian', 'Colaba Cuffe Parade',     'Mumbai',    'India', 'SRFF100222');

-- ----------------------------------------------------------------------------
-- 3. AIRLINES (6 Carriers)
-- ----------------------------------------------------------------------------
INSERT INTO airlines (airline_id, airline_name, iata_code, icao_code, country, contact_email, contact_phone) VALUES
(1, 'SkyRoute Airways',   'SR', 'SRT', 'India',                'support@skyroute.demo',     '+91-40-6600-1000'),
(2, 'Air India',          'AI', 'AIC', 'India',                'care@airindia.demo',        '+91-11-2466-7473'),
(3, 'IndiGo',             '6E', 'IGO', 'India',                'desk@indigo.demo',          '+91-124-617-3838'),
(4, 'Vistara Express',    'UK', 'VTI', 'India',                'concierge@vistara.demo',    '+91-92892-28888'),
(5, 'Emirates',           'EK', 'UAE', 'United Arab Emirates', 'skywards@emirates.demo',    '+971-600-555555'),
(6, 'Singapore Airlines', 'SQ', 'SIA', 'Singapore',            'krisflyer@singapore.demo',  '+65-6223-8888');

-- ----------------------------------------------------------------------------
-- 4. AIRPORTS (16 Realistic Domestic & International Airports)
-- ----------------------------------------------------------------------------
INSERT INTO airports (airport_id, airport_name, iata_code, city, country, timezone, terminal_info) VALUES
(1,  'Rajiv Gandhi International Airport',          'HYD', 'Hyderabad', 'India',                'Asia/Kolkata',     'Integrated Passenger Terminal (T1)'),
(2,  'Indira Gandhi International Airport',         'DEL', 'Delhi',     'India',                'Asia/Kolkata',     'Terminals T1, T2 & T3'),
(3,  'Chhatrapati Shivaji Maharaj International',   'BOM', 'Mumbai',    'India',                'Asia/Kolkata',     'Terminals T1 & T2'),
(4,  'Kempegowda International Airport',            'BLR', 'Bengaluru', 'India',                'Asia/Kolkata',     'Terminals T1 & T2'),
(5,  'Chennai International Airport',               'MAA', 'Chennai',   'India',                'Asia/Kolkata',     'Terminals T1, T2 & T4'),
(6,  'Netaji Subhas Chandra Bose International',    'CCU', 'Kolkata',   'India',                'Asia/Kolkata',     'Integrated Terminal T2'),
(7,  'Manohar International Airport',               'GOX', 'Goa',       'India',                'Asia/Kolkata',     'Main Passenger Terminal'),
(8,  'Cochin International Airport',                'COK', 'Kochi',     'India',                'Asia/Kolkata',     'Terminals T1 & T3'),
(9,  'Sardar Vallabhbhai Patel International',      'AMD', 'Ahmedabad', 'India',                'Asia/Kolkata',     'Terminals T1 & T2'),
(10, 'Pune International Airport',                  'PNQ', 'Pune',      'India',                'Asia/Kolkata',     'New Integrated Terminal'),
(11, 'Dubai International Airport',                 'DXB', 'Dubai',     'United Arab Emirates', 'Asia/Dubai',       'Terminals T1, T2 & T3'),
(12, 'London Heathrow Airport',                     'LHR', 'London',    'United Kingdom',       'Europe/London',    'Terminals T2, T3, T4 & T5'),
(13, 'Paris Charles de Gaulle Airport',             'CDG', 'Paris',     'France',               'Europe/Paris',     'Terminals T1, T2 & T3'),
(14, 'Singapore Changi Airport',                    'SIN', 'Singapore', 'Singapore',            'Asia/Singapore',   'Terminals T1, T2, T3 & T4'),
(15, 'John F. Kennedy International Airport',       'JFK', 'New York',  'United States',        'America/New_York', 'Terminals T1, T4, T5, T7 & T8'),
(16, 'Hamad International Airport',                 'DOH', 'Doha',      'Qatar',                'Asia/Qatar',       'Main Concourses A-E');

-- ----------------------------------------------------------------------------
-- 5. AIRCRAFT (8 Fleet Units)
-- Compact realistic cabin maps (36 to 48 seats) for crisp visual seat selection
-- ----------------------------------------------------------------------------
INSERT INTO aircraft (aircraft_id, airline_id, registration_number, model, manufacturer, total_seats, economy_seats, business_seats, first_class_seats, seat_layout_config, status) VALUES
(1, 1, 'VT-SR101', 'Airbus A321neo',      'Airbus', 42, 30, 8,  4, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(2, 1, 'VT-SR202', 'Boeing 787-9',        'Boeing', 48, 30, 12, 6, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(3, 2, 'VT-AI301', 'Boeing 777-300ER',    'Boeing', 48, 30, 12, 6, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(4, 3, 'VT-6E401', 'Airbus A320neo',      'Airbus', 36, 24, 8,  4, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(5, 4, 'VT-UK501', 'Boeing 787-8',        'Boeing', 42, 30, 8,  4, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(6, 5, 'A6-EK601', 'Airbus A380-800',     'Airbus', 48, 30, 12, 6, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(7, 6, '9V-SQ701', 'Airbus A350-900',     'Airbus', 42, 30, 8,  4, '{"colsPerRow":6,"aisleAfter":"C"}', 'active'),
(8, 1, 'VT-SR303', 'Airbus A320neo',      'Airbus', 36, 24, 8,  4, '{"colsPerRow":6,"aisleAfter":"C"}', 'active');

-- ----------------------------------------------------------------------------
-- 6. AIRCRAFT SEATS (Generated via MySQL 8 Recursive CTE per Aircraft)
-- 42-seat layout (rows 1-7 x A-F): Row 1=First (4: A,C,D,F) or 6 cols; let's map exact counts:
-- Let's populate exact seat maps using clean recursive sequences:
-- 36-seat: Row 1 (4 first: A,C,D,F), Rows 2-3 (8 business: A,C,D,F), Rows 4-7 (24 economy: A-F)
-- 42-seat: Row 1 (4 first: A,C,D,F), Rows 2-3 (8 business: A,C,D,F), Rows 4-8 (30 economy: A-F)
-- 48-seat: Row 1 (6 first: A-F), Rows 2-3 (12 business: A-F), Rows 4-8 (30 economy: A-F)
-- ----------------------------------------------------------------------------
INSERT INTO aircraft_seats (aircraft_id, seat_number, cabin_class, seat_type, row_num, col_letter, price_multiplier, is_exit_row)
WITH RECURSIVE
rows_seq AS (SELECT 1 AS r UNION ALL SELECT r + 1 FROM rows_seq WHERE r < 8),
cols_seq AS (
  SELECT 'A' AS c, 'window' AS stype UNION ALL
  SELECT 'B', 'middle' UNION ALL
  SELECT 'C', 'aisle'  UNION ALL
  SELECT 'D', 'aisle'  UNION ALL
  SELECT 'E', 'middle' UNION ALL
  SELECT 'F', 'window'
)
SELECT
  a.aircraft_id,
  CONCAT(r.r, c.c) AS seat_number,
  CASE
    WHEN r.r = 1 THEN 'first'
    WHEN r.r IN (2, 3) THEN 'business'
    ELSE 'economy'
  END AS cabin_class,
  c.stype AS seat_type,
  r.r AS row_num,
  c.c AS col_letter,
  CASE
    WHEN c.stype = 'window' THEN 1.08
    WHEN c.stype = 'aisle' THEN 1.04
    ELSE 1.00
  END AS price_multiplier,
  IF(r.r = 5, TRUE, FALSE) AS is_exit_row
FROM aircraft a
CROSS JOIN rows_seq r
CROSS JOIN cols_seq c
WHERE
  (a.total_seats = 36 AND r.r <= 7 AND NOT (r.r <= 3 AND c.c IN ('B', 'E')))
  OR (a.total_seats = 42 AND r.r <= 8 AND NOT (r.r <= 3 AND c.c IN ('B', 'E')))
  OR (a.total_seats = 48 AND r.r <= 8);

-- ----------------------------------------------------------------------------
-- 7. ROUTES (16 Domestic & International Corridors)
-- ----------------------------------------------------------------------------
INSERT INTO routes (route_id, source_airport_id, destination_airport_id, distance_km, estimated_duration_mins, is_available) VALUES
(1,  1, 2,  1253, 135, TRUE),  -- HYD -> DEL
(2,  2, 1,  1253, 135, TRUE),  -- DEL -> HYD
(3,  1, 3,   617,  85, TRUE),  -- HYD -> BOM
(4,  3, 1,   617,  85, TRUE),  -- BOM -> HYD
(5,  1, 4,   502,  70, TRUE),  -- HYD -> BLR
(6,  4, 1,   502,  70, TRUE),  -- BLR -> HYD
(7,  2, 3,  1136, 130, TRUE),  -- DEL -> BOM
(8,  3, 2,  1136, 130, TRUE),  -- BOM -> DEL
(9,  1, 11, 2540, 235, TRUE),  -- HYD -> DXB
(10, 11, 1, 2540, 225, TRUE),  -- DXB -> HYD
(11, 2, 11, 2195, 220, TRUE),  -- DEL -> DXB
(12, 4, 14, 3175, 275, TRUE),  -- BLR -> SIN
(13, 14, 4, 3175, 280, TRUE),  -- SIN -> BLR
(14, 2, 12, 6725, 555, TRUE),  -- DEL -> LHR
(15, 3, 13, 7005, 570, TRUE),  -- BOM -> CDG
(16, 2, 15, 11755, 920, TRUE); -- DEL -> JFK

-- ----------------------------------------------------------------------------
-- 8. FLIGHTS (26 Simulated Flights relative to CURDATE() so search always works)
-- ----------------------------------------------------------------------------
INSERT INTO flights (flight_id, flight_number, airline_id, aircraft_id, route_id, departure_time, arrival_time, duration_mins, economy_capacity, business_capacity, first_class_capacity, base_fare, business_fare_multiplier, first_fare_multiplier, status, gate_number, terminal, is_simulated) VALUES
-- Past / Landed Flights (for analytics & completed history)
(1,  'SR101', 1, 1, 1,  DATE_SUB(TIMESTAMP(CURDATE(), '07:30:00'), INTERVAL 45 DAY), DATE_SUB(TIMESTAMP(CURDATE(), '09:45:00'), INTERVAL 45 DAY), 135, 30, 8, 4,  4850.00, 1.85, 3.10, 'Landed',    'A04', 'T1', TRUE),
(2,  'SR102', 1, 1, 2,  DATE_SUB(TIMESTAMP(CURDATE(), '18:00:00'), INTERVAL 28 DAY), DATE_SUB(TIMESTAMP(CURDATE(), '20:15:00'), INTERVAL 28 DAY), 135, 30, 8, 4,  4950.00, 1.85, 3.10, 'Landed',    'B12', 'T3', TRUE),
(3,  'EK525', 5, 6, 9,  DATE_SUB(TIMESTAMP(CURDATE(), '09:15:00'), INTERVAL 14 DAY), DATE_SUB(TIMESTAMP(CURDATE(), '13:10:00'), INTERVAL 14 DAY), 235, 30, 12, 6, 15200.00, 2.10, 3.60, 'Landed',    'I02', 'T1', TRUE),

-- Upcoming Flights (Days +1 to +10)
(4,  'SR201', 1, 1, 1,  DATE_ADD(TIMESTAMP(CURDATE(), '06:45:00'), INTERVAL 1 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '09:00:00'), INTERVAL 1 DAY),  135, 30, 8, 4,  4900.00, 1.85, 3.10, 'Scheduled', 'A07', 'T1', TRUE),
(5,  '6E412', 3, 4, 1,  DATE_ADD(TIMESTAMP(CURDATE(), '11:20:00'), INTERVAL 1 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '13:35:00'), INTERVAL 1 DAY),  135, 24, 8, 4,  4450.00, 1.75, 2.90, 'Scheduled', 'A11', 'T1', TRUE),
(6,  'UK870', 4, 5, 1,  DATE_ADD(TIMESTAMP(CURDATE(), '17:40:00'), INTERVAL 1 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '19:55:00'), INTERVAL 1 DAY),  135, 30, 8, 4,  5400.00, 1.90, 3.20, 'Scheduled', 'A03', 'T1', TRUE),
(7,  'SR202', 1, 1, 2,  DATE_ADD(TIMESTAMP(CURDATE(), '10:30:00'), INTERVAL 2 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '12:45:00'), INTERVAL 2 DAY),  135, 30, 8, 4,  5100.00, 1.85, 3.10, 'Scheduled', 'B09', 'T3', TRUE),
(8,  'SR203', 1, 8, 3,  DATE_ADD(TIMESTAMP(CURDATE(), '08:15:00'), INTERVAL 1 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '09:40:00'), INTERVAL 1 DAY),   85, 24, 8, 4,  3450.00, 1.80, 2.95, 'Scheduled', 'A02', 'T1', TRUE),
(9,  '6E508', 3, 4, 3,  DATE_ADD(TIMESTAMP(CURDATE(), '15:10:00'), INTERVAL 1 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '16:35:00'), INTERVAL 1 DAY),   85, 24, 8, 4,  3200.00, 1.75, 2.80, 'Boarding',  'A09', 'T1', TRUE),
(10, 'SR204', 1, 8, 4,  DATE_ADD(TIMESTAMP(CURDATE(), '19:20:00'), INTERVAL 2 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '20:45:00'), INTERVAL 2 DAY),   85, 24, 8, 4,  3550.00, 1.80, 2.95, 'Scheduled', 'C05', 'T2', TRUE),
(11, 'SR205', 1, 8, 5,  DATE_ADD(TIMESTAMP(CURDATE(), '07:10:00'), INTERVAL 2 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '08:20:00'), INTERVAL 2 DAY),   70, 24, 8, 4,  2850.00, 1.75, 2.80, 'Scheduled', 'A01', 'T1', TRUE),
(12, 'SR206', 1, 8, 6,  DATE_ADD(TIMESTAMP(CURDATE(), '20:10:00'), INTERVAL 3 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '21:20:00'), INTERVAL 3 DAY),   70, 24, 8, 4,  2950.00, 1.75, 2.80, 'Scheduled', 'D04', 'T2', TRUE),
(13, 'AI805', 2, 3, 7,  DATE_ADD(TIMESTAMP(CURDATE(), '09:00:00'), INTERVAL 2 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '11:10:00'), INTERVAL 2 DAY),  130, 30, 12, 6, 4950.00, 1.95, 3.30, 'Scheduled', 'B14', 'T3', TRUE),
(14, 'UK995', 4, 5, 7,  DATE_ADD(TIMESTAMP(CURDATE(), '14:30:00'), INTERVAL 2 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '16:40:00'), INTERVAL 2 DAY),  130, 30, 8, 4,  5250.00, 1.90, 3.20, 'Delayed',   'B02', 'T3', TRUE),
(15, 'AI806', 2, 3, 8,  DATE_ADD(TIMESTAMP(CURDATE(), '18:30:00'), INTERVAL 4 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '20:40:00'), INTERVAL 4 DAY),  130, 30, 12, 6, 5100.00, 1.95, 3.30, 'Scheduled', 'C11', 'T2', TRUE),
(16, 'EK527', 5, 6, 9,  DATE_ADD(TIMESTAMP(CURDATE(), '04:15:00'), INTERVAL 2 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '08:10:00'), INTERVAL 2 DAY),  235, 30, 12, 6, 15800.00, 2.15, 3.70, 'Scheduled', 'I01', 'T1', TRUE),
(17, 'SR501', 1, 2, 9,  DATE_ADD(TIMESTAMP(CURDATE(), '21:15:00'), INTERVAL 3 DAY),  DATE_ADD(DATE_ADD(TIMESTAMP(CURDATE(), '21:15:00'), INTERVAL 3 DAY), INTERVAL 235 MINUTE),  235, 30, 12, 6, 13900.00, 1.95, 3.30, 'Scheduled', 'I04', 'T1', TRUE),
(18, 'EK528', 5, 6, 10, DATE_ADD(TIMESTAMP(CURDATE(), '13:45:00'), INTERVAL 5 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '17:30:00'), INTERVAL 5 DAY),  225, 30, 12, 6, 16200.00, 2.15, 3.70, 'Scheduled', 'E08', 'T3', TRUE),
(19, 'AI995', 2, 3, 11, DATE_ADD(TIMESTAMP(CURDATE(), '20:30:00'), INTERVAL 3 DAY),  DATE_ADD(DATE_ADD(TIMESTAMP(CURDATE(), '20:30:00'), INTERVAL 3 DAY), INTERVAL 220 MINUTE),  220, 30, 12, 6, 14500.00, 2.00, 3.40, 'Scheduled', 'B21', 'T3', TRUE),
(20, 'SQ503', 6, 7, 12, DATE_ADD(TIMESTAMP(CURDATE(), '23:05:00'), INTERVAL 3 DAY),  DATE_ADD(DATE_ADD(TIMESTAMP(CURDATE(), '23:05:00'), INTERVAL 3 DAY), INTERVAL 275 MINUTE),  275, 30, 8, 4,  18400.00, 2.20, 3.80, 'Scheduled', 'D10', 'T2', TRUE),
(21, 'SQ502', 6, 7, 13, DATE_ADD(TIMESTAMP(CURDATE(), '19:45:00'), INTERVAL 6 DAY),  DATE_ADD(DATE_ADD(TIMESTAMP(CURDATE(), '19:45:00'), INTERVAL 6 DAY), INTERVAL 280 MINUTE),  280, 30, 8, 4,  18900.00, 2.20, 3.80, 'Scheduled', 'F16', 'T3', TRUE),
(22, 'SR701', 1, 2, 14, DATE_ADD(TIMESTAMP(CURDATE(), '02:15:00'), INTERVAL 4 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '11:30:00'), INTERVAL 4 DAY),  555, 30, 12, 6, 32500.00, 2.25, 3.90, 'Scheduled', 'B31', 'T3', TRUE),
(23, 'AI161', 2, 3, 14, DATE_ADD(TIMESTAMP(CURDATE(), '13:30:00'), INTERVAL 5 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '22:45:00'), INTERVAL 5 DAY),  555, 30, 12, 6, 34200.00, 2.25, 3.90, 'Scheduled', 'B28', 'T3', TRUE),
(24, 'SR705', 1, 2, 15, DATE_ADD(TIMESTAMP(CURDATE(), '01:50:00'), INTERVAL 5 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '11:20:00'), INTERVAL 5 DAY),  570, 30, 12, 6, 35800.00, 2.25, 3.90, 'Scheduled', 'C19', 'T2', TRUE),
(25, 'AI101', 2, 3, 16, DATE_ADD(TIMESTAMP(CURDATE(), '02:00:00'), INTERVAL 6 DAY),  DATE_ADD(TIMESTAMP(CURDATE(), '17:20:00'), INTERVAL 6 DAY),  920, 30, 12, 6, 54000.00, 2.35, 4.10, 'Scheduled', 'B35', 'T3', TRUE),
(26, 'SR299', 1, 1, 1,  DATE_ADD(TIMESTAMP(CURDATE(), '22:00:00'), INTERVAL 4 DAY),  DATE_ADD(DATE_ADD(TIMESTAMP(CURDATE(), '22:00:00'), INTERVAL 4 DAY), INTERVAL 135 MINUTE),  135, 30, 8, 4,  4600.00, 1.85, 3.10, 'Cancelled', 'A12', 'T1', TRUE);

-- Populate flight_seat_inventory for all 26 flights
CALL sp_generate_flight_seat_inventory(1);
CALL sp_generate_flight_seat_inventory(2);
CALL sp_generate_flight_seat_inventory(3);
CALL sp_generate_flight_seat_inventory(4);
CALL sp_generate_flight_seat_inventory(5);
CALL sp_generate_flight_seat_inventory(6);
CALL sp_generate_flight_seat_inventory(7);
CALL sp_generate_flight_seat_inventory(8);
CALL sp_generate_flight_seat_inventory(9);
CALL sp_generate_flight_seat_inventory(10);
CALL sp_generate_flight_seat_inventory(11);
CALL sp_generate_flight_seat_inventory(12);
CALL sp_generate_flight_seat_inventory(13);
CALL sp_generate_flight_seat_inventory(14);
CALL sp_generate_flight_seat_inventory(15);
CALL sp_generate_flight_seat_inventory(16);
CALL sp_generate_flight_seat_inventory(17);
CALL sp_generate_flight_seat_inventory(18);
CALL sp_generate_flight_seat_inventory(19);
CALL sp_generate_flight_seat_inventory(20);
CALL sp_generate_flight_seat_inventory(21);
CALL sp_generate_flight_seat_inventory(22);
CALL sp_generate_flight_seat_inventory(23);
CALL sp_generate_flight_seat_inventory(24);
CALL sp_generate_flight_seat_inventory(25);
CALL sp_generate_flight_seat_inventory(26);

-- ----------------------------------------------------------------------------
-- 9. CANCELLATION POLICIES
-- ----------------------------------------------------------------------------
INSERT INTO cancellation_policies (policy_id, policy_name, min_hours_before_departure, refund_percentage, flat_cancellation_fee, is_active) VALUES
(1, 'Flexible (> 72 Hours Prior)',  72, 90.00,  500.00, TRUE),
(2, 'Standard (24 - 72 Hours)',     24, 70.00, 1000.00, TRUE),
(3, 'Last-Minute (4 - 24 Hours)',    4, 40.00, 1500.00, TRUE),
(4, 'No-Show Window (< 4 Hours)',    0,  0.00,    0.00, TRUE);

-- ----------------------------------------------------------------------------
-- 10. PROMOTIONAL OFFERS
-- ----------------------------------------------------------------------------
INSERT INTO promotional_offers (offer_id, promo_code, title, description, discount_type, discount_value, min_booking_amount, max_discount, valid_from, valid_until, usage_limit, used_count, is_active) VALUES
(1, 'SKYFIRST15', '15% Off First Journey',      'Save 15% up to INR 2,500 on bookings above INR 4,000.', 'percentage', 15.00, 4000.00, 2500.00, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_ADD(NOW(), INTERVAL 180 DAY), 500, 3, TRUE),
(2, 'FLYHYD500',  'Flat INR 500 Off Domestic',  'Instant INR 500 discount on domestic flights.',          'flat',       500.00, 3000.00,  500.00, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_ADD(NOW(), INTERVAL 180 DAY), 300, 2, TRUE),
(3, 'BIZLUX20',   '20% Off Business & First',   'Luxury cabin upgrade offer up to INR 6,000 off.',        'percentage', 20.00, 9000.00, 6000.00, DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_ADD(NOW(), INTERVAL 180 DAY), 150, 1, TRUE),
(4, 'STUDENT10',  '10% Academic & Student Fare','Flat 10% student discount up to INR 1,500.',             'percentage', 10.00, 2500.00, 1500.00, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_ADD(NOW(), INTERVAL 365 DAY), 999, 0, TRUE);

-- ----------------------------------------------------------------------------
-- 11. SAMPLE BOOKINGS, PASSENGERS, SEATS, PAYMENTS, CANCELLATIONS & REFUNDS
-- Spread across recent months so Recharts Monthly Trends & Analytics look rich
-- ----------------------------------------------------------------------------
INSERT INTO bookings (booking_id, pnr, trip_group_ref, passenger_id, flight_id, linked_booking_id, trip_type, cabin_class, booking_date, num_passengers, subtotal_amount, discount_amount, tax_amount, total_amount, booking_status, payment_status) VALUES
(1,  'SR8K2P', NULL,      1, 1,  NULL, 'one_way',    'economy',  DATE_SUB(NOW(), INTERVAL 52 DAY), 2, 10476.00,  500.00, 1197.12, 11173.12, 'Completed', 'Successful'),
(2,  'SR9M4Q', NULL,      2, 2,  NULL, 'one_way',    'business', DATE_SUB(NOW(), INTERVAL 35 DAY), 1,  9890.10,    0.00, 1186.81, 11076.91, 'Completed', 'Successful'),
(3,  'SR3T7W', NULL,      3, 3,  NULL, 'one_way',    'first',    DATE_SUB(NOW(), INTERVAL 22 DAY), 1, 59097.60, 6000.00, 6371.71, 59469.31, 'Completed', 'Successful'),
(4,  'SR4X9N', 'TRPG101', 1, 4,  NULL, 'round_trip', 'economy',  DATE_SUB(NOW(), INTERVAL 5 DAY),  1,  5292.00,  500.00,  575.04,  5367.04, 'Confirmed', 'Successful'),
(5,  'SR4X9R', 'TRPG101', 1, 7,  4,    'round_trip', 'economy',  DATE_SUB(NOW(), INTERVAL 5 DAY),  1,  5508.00,    0.00,  660.96,  6168.96, 'Confirmed', 'Successful'),
(6,  'SR6V2L', NULL,      4, 5,  NULL, 'one_way',    'economy',  DATE_SUB(NOW(), INTERVAL 4 DAY),  2,  9434.00, 1415.10,  962.27,  8981.17, 'Confirmed', 'Successful'),
(7,  'SR7C5H', NULL,      5, 16, NULL, 'one_way',    'business', DATE_SUB(NOW(), INTERVAL 3 DAY),  1, 36687.60,    0.00, 4402.51, 41090.11, 'Confirmed', 'Successful'),
(8,  'SR2D8J', NULL,      6, 20, NULL, 'one_way',    'economy',  DATE_SUB(NOW(), INTERVAL 3 DAY),  1, 19872.00, 2500.00, 2084.64, 19456.64, 'Confirmed', 'Successful'),
(9,  'SR5B3M', NULL,      7, 22, NULL, 'one_way',    'business', DATE_SUB(NOW(), INTERVAL 2 DAY),  1, 78975.00,    0.00, 9477.00, 88452.00, 'Confirmed', 'Successful'),
(10, 'SR9F1K', NULL,      8, 25, NULL, 'one_way',    'first',    DATE_SUB(NOW(), INTERVAL 2 DAY),  1, 239112.00,   0.00, 28693.44,267805.44,'Confirmed', 'Successful'),
(11, 'SR1G6P', NULL,      9, 8,  NULL, 'one_way',    'economy',  DATE_SUB(NOW(), INTERVAL 2 DAY),  1,  3726.00,    0.00,  447.12,  4173.12, 'Cancelled', 'Refunded'),
(12, 'SR8N4Z', NULL,     10, 13, NULL, 'one_way',    'economy',  DATE_SUB(NOW(), INTERVAL 1 DAY),  1,  5346.00,    0.00,  641.52,  5987.52, 'Cancelled', 'Refunded'),
(13, 'SR3Y5T', NULL,     11, 14, NULL, 'one_way',    'economy',  DATE_SUB(NOW(), INTERVAL 1 DAY),  1,  5460.00,    0.00,  655.20,  6115.20, 'Pending',   'Failed'),
(14, 'SR7Q2V', NULL,     12, 17, NULL, 'one_way',    'economy',  NOW(),                            1, 15012.00, 2251.80, 1531.22, 14291.42, 'Confirmed', 'Successful');

INSERT INTO booking_passengers (booking_passenger_id, booking_id, full_name, age, gender, id_type, id_number, is_primary) VALUES
(1,  1,  'Aarav Sharma',     30, 'Male',   'Passport', 'Z4821001', TRUE),
(2,  1,  'Diya Reddy',       28, 'Female', 'Passport', 'Z4821002', FALSE),
(3,  2,  'Diya Reddy',       28, 'Female', 'Passport', 'Z4821002', TRUE),
(4,  3,  'Rohan Verma',      33, 'Male',   'Passport', 'Z4821003', TRUE),
(5,  4,  'Aarav Sharma',     30, 'Male',   'Passport', 'Z4821001', TRUE),
(6,  5,  'Aarav Sharma',     30, 'Male',   'Passport', 'Z4821001', TRUE),
(7,  6,  'Ananya Iyer',      31, 'Female', 'Passport', 'Z4821004', TRUE),
(8,  6,  'Karthik Iyer',     34, 'Male',   'Aadhaar',  '7845-2211-9045', FALSE),
(9,  7,  'Vikram Patel',     37, 'Male',   'Passport', 'Z4821005', TRUE),
(10, 8,  'Meera Nair',       29, 'Female', 'Passport', 'Z4821006', TRUE),
(11, 9,  'Kabir Singh',      35, 'Male',   'Passport', 'Z4821007', TRUE),
(12, 10, 'Priya Menon',      32, 'Female', 'Passport', 'Z4821008', TRUE),
(13, 11, 'Arjun Kapoor',     36, 'Male',   'Passport', 'Z4821009', TRUE),
(14, 12, 'Sneha Kulkarni',   27, 'Female', 'Passport', 'Z4821010', TRUE),
(15, 13, 'Aditya Joshi',     34, 'Male',   'Passport', 'Z4821011', TRUE),
(16, 14, 'Kavya Rao',        29, 'Female', 'Passport', 'Z4821012', TRUE);

-- Reserve seats cleanly using inventory lookup
INSERT INTO booking_seats (booking_id, flight_id, inventory_id, booking_passenger_id, seat_number, cabin_class, seat_fare, active_lock)
SELECT 1, 1, fsi.inventory_id, 1, '4A', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 1 AND s.seat_number = '4A'
UNION ALL
SELECT 1, 1, fsi.inventory_id, 2, '4B', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 1 AND s.seat_number = '4B'
UNION ALL
SELECT 2, 2, fsi.inventory_id, 3, '2A', 'business', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 2 AND s.seat_number = '2A'
UNION ALL
SELECT 3, 3, fsi.inventory_id, 4, '1A', 'first', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 3 AND s.seat_number = '1A'
UNION ALL
SELECT 4, 4, fsi.inventory_id, 5, '4A', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 4 AND s.seat_number = '4A'
UNION ALL
SELECT 5, 7, fsi.inventory_id, 6, '4A', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 7 AND s.seat_number = '4A'
UNION ALL
SELECT 6, 5, fsi.inventory_id, 7, '4A', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 5 AND s.seat_number = '4A'
UNION ALL
SELECT 6, 5, fsi.inventory_id, 8, '4C', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 5 AND s.seat_number = '4C'
UNION ALL
SELECT 7, 16, fsi.inventory_id, 9, '2A', 'business', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 16 AND s.seat_number = '2A'
UNION ALL
SELECT 8, 20, fsi.inventory_id, 10, '5A', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 20 AND s.seat_number = '5A'
UNION ALL
SELECT 9, 22, fsi.inventory_id, 11, '2A', 'business', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 22 AND s.seat_number = '2A'
UNION ALL
SELECT 10, 25, fsi.inventory_id, 12, '1A', 'first', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 25 AND s.seat_number = '1A'
UNION ALL
-- Cancelled bookings release active_lock = NULL
SELECT 11, 8, fsi.inventory_id, 13, '4A', 'economy', fsi.seat_price, NULL FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 8 AND s.seat_number = '4A'
UNION ALL
SELECT 12, 13, fsi.inventory_id, 14, '5F', 'economy', fsi.seat_price, NULL FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 13 AND s.seat_number = '5F'
UNION ALL
SELECT 14, 17, fsi.inventory_id, 16, '4F', 'economy', fsi.seat_price, 1 FROM flight_seat_inventory fsi JOIN aircraft_seats s ON fsi.aircraft_seat_id = s.aircraft_seat_id WHERE fsi.flight_id = 17 AND s.seat_number = '4F';

-- Sync inventory status to reserved for active locks
UPDATE flight_seat_inventory fsi
INNER JOIN booking_seats bs ON fsi.inventory_id = bs.inventory_id
SET fsi.status = 'reserved'
WHERE bs.active_lock = 1;

-- Payments
INSERT INTO payments (payment_id, booking_id, transaction_ref, amount, payment_method, payment_status, masked_account_info, payment_date, gateway_response) VALUES
(1,  1,  'TXN-DEMO-1001', 11173.12, 'UPI',         'Successful', 'aa***@okaxis',       DATE_SUB(NOW(), INTERVAL 52 DAY), 'Approved by Simulated UPI Switch'),
(2,  2,  'TXN-DEMO-1002', 11076.91, 'Credit Card', 'Successful', '**** **** **** 4242', DATE_SUB(NOW(), INTERVAL 35 DAY), 'Approved by Simulated Card Network'),
(3,  3,  'TXN-DEMO-1003', 59469.31, 'Net Banking', 'Successful', 'HDF***',             DATE_SUB(NOW(), INTERVAL 22 DAY), 'Approved by Simulated NetBanking'),
(4,  4,  'TXN-DEMO-1004',  5367.04, 'UPI',         'Successful', 'aa***@okaxis',       DATE_SUB(NOW(), INTERVAL 5 DAY),  'Approved by Simulated UPI Switch'),
(5,  5,  'TXN-DEMO-1005',  6168.96, 'UPI',         'Successful', 'aa***@okaxis',       DATE_SUB(NOW(), INTERVAL 5 DAY),  'Approved by Simulated UPI Switch'),
(6,  6,  'TXN-DEMO-1006',  8981.17, 'Debit Card',  'Successful', '**** **** **** 8812', DATE_SUB(NOW(), INTERVAL 4 DAY),  'Approved by Simulated Card Network'),
(7,  7,  'TXN-DEMO-1007', 41090.11, 'Credit Card', 'Successful', '**** **** **** 9019', DATE_SUB(NOW(), INTERVAL 3 DAY),  'Approved by Simulated Card Network'),
(8,  8,  'TXN-DEMO-1008', 19456.64, 'UPI',         'Successful', 'me***@ybl',          DATE_SUB(NOW(), INTERVAL 3 DAY),  'Approved by Simulated UPI Switch'),
(9,  9,  'TXN-DEMO-1009', 88452.00, 'Net Banking', 'Successful', 'ICI***',             DATE_SUB(NOW(), INTERVAL 2 DAY),  'Approved by Simulated NetBanking'),
(10, 10, 'TXN-DEMO-1010',267805.44, 'Credit Card', 'Successful', '**** **** **** 5501', DATE_SUB(NOW(), INTERVAL 2 DAY),  'Approved by Simulated Card Network'),
(11, 11, 'TXN-DEMO-1011',  4173.12, 'UPI',         'Refunded',   'ar***@oksbi',        DATE_SUB(NOW(), INTERVAL 2 DAY),  'Refunded following cancellation'),
(12, 12, 'TXN-DEMO-1012',  5987.52, 'Debit Card',  'Refunded',   '**** **** **** 3321', DATE_SUB(NOW(), INTERVAL 1 DAY),  'Refunded following cancellation'),
(13, 13, 'TXN-DEMO-1013',  6115.20, 'Credit Card', 'Failed',     '**** **** **** 1111', DATE_SUB(NOW(), INTERVAL 1 DAY),  'Simulated Bank Authorization Declined'),
(14, 14, 'TXN-DEMO-1014', 14291.42, 'UPI',         'Successful', 'ka***@okicici',      NOW(),                            'Approved by Simulated UPI Switch');

-- Sample Cancellations & Refunds
INSERT INTO cancellations (cancellation_id, booking_id, cancelled_by_user_id, cancellation_date, cancellation_reason, hours_before_departure, cancellation_fee, refund_percentage, cancellation_status) VALUES
(1, 11, 10, DATE_SUB(NOW(), INTERVAL 1 DAY), 'Schedule conflict with client meeting', 48.00, 1251.94, 70.00, 'Processed'),
(2, 12, 11, NOW(),                            'Change of travel dates',                80.00,  598.75, 90.00, 'Processed');

INSERT INTO refunds (refund_id, cancellation_id, payment_id, booking_id, refund_amount, refund_status, refund_transaction_ref, refund_date, notes) VALUES
(1, 1, 11, 11, 2921.18, 'Processed', 'RFD-DEMO-9001', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Standard 70% refund processed'),
(2, 2, 12, 12, 5388.77, 'Processed', 'RFD-DEMO-9002', NOW(),                           'Flexible 90% refund processed');

-- Promo Usage Records
INSERT INTO booking_offers (booking_id, offer_id, discount_applied) VALUES
(1,  2,  500.00),
(3,  3, 6000.00),
(4,  2,  500.00),
(6,  1, 1415.10),
(8,  1, 2500.00),
(14, 1, 2251.80);

-- Sample Welcome Notification
INSERT INTO notifications (user_id, booking_id, title, message, type, is_read) VALUES
(2, 4, 'Upcoming Trip: HYD to DEL', 'Your flight SR201 (PNR: SR4X9N) is Scheduled. Web check-in opens 24h before departure.', 'flight_update', FALSE),
(2, NULL, 'Welcome to SkyRoute Rewards', 'Use promo code SKYFIRST15 for 15% off your next booking above INR 4,000.', 'promo', FALSE);
