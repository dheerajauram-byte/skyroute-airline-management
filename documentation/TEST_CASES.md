# SkyRoute Airline Management System — Test Cases & QA Verification

All test cases below are verified against the live Express REST API, React frontend, and MySQL 8.4 database (`skyroute_airline_db`) via automated integration tests in [tests/api.test.js](../tests/api.test.js).

| ID | Module | Test Scenario | Expected Result | Status |
|---|---|---|---|---|
| TC-01 | System / DB | Health check endpoint `GET /api/health` | HTTP 200 `{ status: "ok", database: "connected" }` | Pass |
| TC-02 | Auth | Passenger registration with valid profile | HTTP 201, inserts into `users` & `passengers`, returns JWT | Pass |
| TC-03 | Auth | Duplicate email registration attempt | HTTP 409 Conflict, prevents duplicate user | Pass |
| TC-04 | Auth | Passenger login with invalid password | HTTP 401 Unauthorized | Pass |
| TC-05 | Auth / RBAC | Passenger accessing `GET /api/admin/dashboard` | HTTP 403 Forbidden (Admin role enforced) | Pass |
| TC-06 | Auth / RBAC | Unauthenticated access to protected route | HTTP 401 Unauthorized | Pass |
| TC-07 | Routes | Admin creates route with identical origin & destination | HTTP 400 Bad Request (rejected by validation & CHECK constraint) | Pass |
| TC-08 | Flights | Admin creates flight with `arrival_time <= departure_time` | HTTP 400 Bad Request | Pass |
| TC-09 | Flights | Admin schedules conflicting flight on same aircraft | HTTP 409 Conflict | Pass |
| TC-10 | Flights | Admin creates valid flight & updates fare/status | HTTP 201 & 200, auto-generates `flight_seat_inventory` | Pass |
| TC-11 | Search | Public flight search `HYD -> DEL` with cabin & pax count | HTTP 200, returns matching live MySQL rows | Pass |
| TC-12 | Seat Map | Retrieve per-flight seat map with cabin pricing | HTTP 200, returns seats ordered by row & column | Pass |
| TC-13 | Concurrency | Two concurrent `POST /api/bookings` for exact same seat | One HTTP 201, one HTTP 409; zero double-booking | Pass |
| TC-14 | Promo | Apply `SKYFIRST15` during booking creation | Discount computed, recorded in `booking_offers` | Pass |
| TC-15 | Payment | Simulate payment failure (`simulate_outcome: "fail"`) | HTTP 402, `payments.payment_status = Failed`, booking remains `Pending` | Pass |
| TC-16 | Payment | Retry payment with simulated success | HTTP 200, `payments` & `bookings` synchronized to `Confirmed` | Pass |
| TC-17 | E-Ticket | Fetch confirmed booking details & safe QR reference | HTTP 200, returns PNR, manifest, seats, safe JSON QR payload | Pass |
| TC-18 | Cancellation | Passenger cancels confirmed booking | `sp_cancel_booking` calculates refund & fee, inserts `cancellations` + `refunds`, releases seats (`active_lock = NULL`) | Pass |
| TC-19 | Re-booking | Another passenger books previously cancelled seat | HTTP 201, released seat successfully re-booked without deleting history | Pass |
| TC-20 | Analytics | Admin dashboard, reports, activity logs, views & procedures | Live MySQL counts, revenue, and trigger audit logs returned | Pass |
