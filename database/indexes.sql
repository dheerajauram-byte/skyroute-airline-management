-- ============================================================================
-- SKYROUTE - INDEXES (Performance Optimization for High-Frequency Queries)
-- ============================================================================
USE skyroute_airline_db;

-- 1. Flights search & schedule lookups
CREATE INDEX idx_flights_flight_number ON flights (flight_number);
CREATE INDEX idx_flights_departure_time ON flights (departure_time);
CREATE INDEX idx_flights_status_departure ON flights (status, departure_time);
CREATE INDEX idx_flights_route_departure ON flights (route_id, departure_time, status);
CREATE INDEX idx_flights_airline ON flights (airline_id);

-- 2. Route & airport search lookups
CREATE INDEX idx_routes_source_airport ON routes (source_airport_id);
CREATE INDEX idx_routes_dest_airport ON routes (destination_airport_id);
CREATE INDEX idx_airports_city ON airports (city);

-- 3. Flight seat inventory availability lookups
CREATE INDEX idx_inventory_flight_status ON flight_seat_inventory (flight_id, status, cabin_class);

-- 4. Bookings lookup by PNR, Passenger, Flight, Status, Date
CREATE INDEX idx_bookings_pnr ON bookings (pnr);
CREATE INDEX idx_bookings_passenger ON bookings (passenger_id, booking_date);
CREATE INDEX idx_bookings_flight ON bookings (flight_id);
CREATE INDEX idx_bookings_status ON bookings (booking_status, payment_status);
CREATE INDEX idx_bookings_trip_group ON bookings (trip_group_ref);

-- 5. Payments, Cancellations, Notifications & Logs
CREATE INDEX idx_payments_booking_status ON payments (booking_id, payment_status);
CREATE INDEX idx_payments_date ON payments (payment_date);
CREATE INDEX idx_cancellations_date ON cancellations (cancellation_date);
CREATE INDEX idx_notifications_user_read ON notifications (user_id, is_read, created_at);
CREATE INDEX idx_admin_logs_entity ON admin_activity_logs (entity_type, created_at);
