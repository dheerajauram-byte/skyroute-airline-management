# SKYROUTE — Airline Management System (DBMS Academic Project)

A full-stack, relational database-driven **Airline Booking & Operations Management System** built with **React + Vite + Tailwind CSS**, **Node.js + Express.js**, and **MySQL 8.0+**.

> **Academic Simulation Notice:** All airlines, airports, aircraft, flight schedules, fares, payments, and customer testimonials in this project are simulated demonstration data created for DBMS academic evaluation. No real card numbers, CVVs, or live GDS feeds are collected or stored.

---

## 1. Key Features

### Public Portal
- Polished airline landing page with flight search widget, popular corridors, live featured flights from MySQL, booking workflow overview, and demo testimonials.
- Advanced Flight Search supporting **One-Way** and **Round-Trip** itineraries, cabin class selection (`Economy`, `Business`, `First`), airline filtering, and sorting by fare, departure time, or duration.
- Detailed Flight Information page with live per-cabin seat counts and terminal/gate info.

### Passenger Portal
- Secure JWT authentication with `bcrypt` password hashing.
- Interactive cabin seat map (`First`, `Business`, `Economy`, exit rows, window/middle/aisle indicators).
- Concurrent booking protection via MySQL transactions (`START TRANSACTION`, `SELECT ... FOR UPDATE`) and active-lock unique constraints.
- Promotional code validation and fare breakdown (subtotal, discount, 12% aviation taxes).
- Simulated payment gateway (`UPI`, `Credit Card`, `Debit Card`, `Net Banking`) supporting both **Success** and **Simulated Failure + Retry** flows.
- Electronic Ticket generation with safe **QR code**, **Print Ticket**, and **Download PDF** (`jsPDF`).
- Policy-driven booking cancellations (`sp_cancel_booking`) that preserve historical rows, calculate refunds, and release seats back to inventory.

### Admin Operations Console
- Protected Role-Based Access Control (passengers strictly blocked with `403 Forbidden`).
- Live Analytics Dashboard with 8 KPIs and 6 **Recharts** visualizations computed from MySQL queries & views.
- Full CRUD management for **Airports**, **Airlines**, **Aircraft & Seat Layouts**, **Routes**, **Flights** (with schedule conflict & invalid-date guards), **Seat Inventory**, **Bookings**, **Promotional Offers**, and **Configurable Cancellation Policies**.
- Analytical DBMS Reports with CSV export and immutable Trigger/Admin Activity Logs.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS v4, React Router, Axios, Lucide React, Recharts, `qrcode.react`, `jsPDF` |
| **Backend** | Node.js, Express.js, `mysql2/promise`, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit` |
| **Database** | MySQL 8.0+ (`skyroute_airline_db`) — 20 tables (3NF), 4 views, 6 stored procedures, 5 triggers, 19 indexes |
| **Testing** | Node built-in test runner (`node:test`) + `assert/strict` against live MySQL |

---

## 3. Database Architecture (`skyroute_airline_db`)

The relational database is normalized to **Third Normal Form (3NF)** and includes:
- **Core Tables (20):** `users`, `passengers`, `airlines`, `airports`, `aircraft`, `aircraft_seats`, `routes`, `flights`, `flight_seat_inventory`, `cancellation_policies`, `bookings`, `booking_passengers`, `booking_seats`, `payments`, `cancellations`, `refunds`, `promotional_offers`, `booking_offers`, `notifications`, `admin_activity_logs`.
- **Views (`database/views.sql`):** `available_flights_view`, `confirmed_bookings_view`, `passenger_booking_history_view`, `flight_revenue_view`.
- **Stored Procedures (`database/procedures.sql`):** `sp_generate_flight_seat_inventory`, `sp_search_available_flights`, `sp_create_booking_reservation`, `sp_cancel_booking`, `sp_get_passenger_booking_history`, `sp_calculate_flight_revenue`.
- **Triggers (`database/triggers.sql`):** `trg_flights_before_insert_validate`, `trg_bookings_after_insert_notify`, `trg_payments_after_update_status`, `trg_flights_after_update_status`, `trg_cancellations_after_insert_audit`.
- **ER Diagram & Normalization:** See [database/er_diagram.md](database/er_diagram.md) and [database/advanced_queries.sql](database/advanced_queries.sql).

---

## 4. Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@skyroute.demo` | `Admin@123` |
| **Passenger (Demo)** | `aarav.sharma@skyroute.demo` | `Passenger@123` |

*(The Login page also provides quick-fill buttons for academic demonstrations.)*

---

## 5. Local Installation & Setup Instructions

### Prerequisites
- **Node.js** v18+ (tested on v26.15.0)
- **MySQL Server** 8.0+ (tested on MySQL 8.4.9)

### Step 1: Configure Backend Environment
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` with your MySQL credentials:
```env
PORT=5000
NODE_ENV=development
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=skyroute_airline_db
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=24h
CLIENT_URL=http://localhost:5173
```

### Step 2: Install Dependencies & Initialize MySQL Database
```bash
# 1. Install backend packages and seed MySQL
cd backend
npm install
npm run db:init
```
*(Alternatively, you can run `database/schema.sql`, `indexes.sql`, `views.sql`, `procedures.sql`, `triggers.sql`, and `seed.sql` sequentially in MySQL Workbench or the `mysql` CLI.)*

```bash
# 2. Install frontend packages
cd ../frontend
npm install
```

### Step 3: Start Backend & Frontend
Terminal 1 (Backend API):
```bash
cd backend
npm run dev
```
Terminal 2 (Frontend Vite App):
```bash
cd frontend
npm run dev
```
Open **http://localhost:5173** in your browser.

### Step 4: Run Automated Integration Tests
```bash
cd backend
npm test
```

---

## 6. REST API Endpoints Summary

| Group | Method & Endpoint | Description | Access |
|---|---|---|---|
| **Health** | `GET /api/health` | Database connectivity status | Public |
| **Auth** | `POST /api/auth/register` | Register new passenger | Public |
| **Auth** | `POST /api/auth/login` | Authenticate user & issue JWT | Public |
| **Auth** | `GET /api/auth/me`, `PUT /api/auth/change-password` | Current user & password update | Authenticated |
| **Flights** | `GET /api/flights/search`, `GET /api/flights/featured` | Search & featured flights | Public |
| **Flights** | `GET /api/flights/:id`, `GET /api/flights/:id/seats` | Flight details & live seat map | Public |
| **Passenger** | `GET/PUT /api/passenger/profile`, `GET /api/passenger/dashboard` | Profile & dashboard stats | Passenger / Admin |
| **Passenger** | `GET /api/passenger/cancellations`, `GET /api/passenger/notifications` | Cancellations & alerts | Passenger / Admin |
| **Bookings** | `POST /api/bookings/preview-fare`, `POST /api/bookings` | Fare calc & atomic booking | Authenticated |
| **Bookings** | `GET /api/bookings/my`, `GET /api/bookings/:id`, `POST /api/bookings/:id/cancel` | Bookings, e-ticket & cancel | Authenticated |
| **Payments** | `POST /api/payments/process`, `GET /api/payments/my` | Simulated checkout & ledger | Authenticated |
| **Admin** | `GET /api/admin/dashboard`, `GET /api/admin/reports`, `GET /api/admin/logs` | Analytics, reports & logs | Admin only |
| **Admin** | `/api/admin/{airlines,airports,aircraft,routes,flights,seats,bookings,payments,cancellations,offers}` | Full CRUD & operations | Admin only |

---

## 7. Project Documentation & Submission Files

- [documentation/PHASE_1_REQUIREMENT_ANALYSIS.pdf](documentation/PHASE_1_REQUIREMENT_ANALYSIS.pdf) & `.docx`
- [documentation/PHASE_1_ONE_MINUTE_PRESENTATION.txt](documentation/PHASE_1_ONE_MINUTE_PRESENTATION.txt)
- [documentation/project_report.pdf](documentation/project_report.pdf) & `.docx`
- [documentation/TEST_CASES.md](documentation/TEST_CASES.md)
- [documentation/diagrams/](documentation/diagrams/) — System Architecture, Use-Case, DFD Level 0 & Level 1
- [documentation/screenshots/](documentation/screenshots/) — Live Application Screenshots

---

## 8. Troubleshooting

- **MySQL Connection Refused / Port Conflict:** Verify `mysqld` is running and `DB_PORT` / `DB_PASSWORD` in `backend/.env` match your local MySQL instance.
- **PowerShell `npm` script policy error on Windows:** Use `npm.cmd` instead of `npm`, or run in Command Prompt / Git Bash.
- **401 Unauthorized on Frontend:** Clear `localStorage` or sign in again if `JWT_SECRET` was changed.
