# SkyRoute Airline Management System — Architecture & Data Flow Diagrams

## 1. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client ["Client Layer (React 18 + Vite + Tailwind CSS)"]
        PubUI["Public Portal\n(Home, Search, Details, Auth)"]
        PaxUI["Passenger Portal\n(Seat Map, Checkout, E-Ticket, Refunds)"]
        AdmUI["Admin Console\n(Analytics, Fleet, Flights, Reports)"]
    end

    subgraph API ["Application Layer (Node.js + Express.js REST API)"]
        AuthMW["Security & Auth Middleware\n(JWT, bcrypt, RBAC, Rate Limit, Helmet)"]
        Ctrl["Controllers & Validators\n(Auth, Flights, Bookings, Payments, Admin)"]
        Pool["mysql2/promise Connection Pool"]
    end

    subgraph DB ["Data Layer (MySQL 8.0+ — skyroute_airline_db)"]
        Tables["20 Normalized Tables (3NF)"]
        Views["4 SQL Views"]
        Procs["6 Stored Procedures\n(Transactions + FOR UPDATE)"]
        Triggers["5 Auditing & Validation Triggers"]
        Indexes["19 Targeted Indexes"]
    end

    PubUI -->|"HTTPS/JSON"| AuthMW
    PaxUI -->|"JWT Bearer"| AuthMW
    AdmUI -->|"Admin JWT"| AuthMW
    AuthMW --> Ctrl
    Ctrl --> Pool
    Pool --> Tables
    Pool --> Views
    Pool --> Procs
    Tables --- Triggers
    Tables --- Indexes
```

## 2. Use-Case Diagram

```mermaid
flowchart LR
    Guest((Guest Visitor))
    Passenger((Registered Passenger))
    Admin((System Administrator))

    subgraph SkyRoute ["SkyRoute Airline Management System"]
        UC1([Search Flights & Fares])
        UC2([View Flight Details])
        UC3([Register & Authenticate])
        UC4([Select Cabin & Seats])
        UC5([Book Flight & Apply Promo])
        UC6([Simulate Payment & Retry])
        UC7([View / Print / PDF E-Ticket])
        UC8([Cancel Booking & Track Refund])
        UC9([Manage Airports, Airlines, Fleet & Routes])
        UC10([Schedule & Update Flights])
        UC11([Manage Bookings, Cancellations & Policy])
        UC12([View Analytics, Reports & Audit Logs])
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3

    Passenger --> UC1
    Passenger --> UC2
    Passenger --> UC4
    Passenger --> UC5
    Passenger --> UC6
    Passenger --> UC7
    Passenger --> UC8

    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
```

## 3. DFD Level 0 (Context Diagram)

```mermaid
flowchart LR
    Passenger(["Passenger"]) -->|"Search Criteria, Traveler Details, Seat Selection, Payment Choice, Cancellation Request"| System[["0.0\nSkyRoute Airline\nManagement System"]]
    System -->|"Available Flights, Seat Map, PNR Confirmation, QR E-Ticket PDF, Refund Status"| Passenger

    Admin(["Administrator"]) -->|"Airports, Airlines, Aircraft, Routes, Flight Schedules, Policy Rules, Promo Codes"| System
    System -->|"Live KPI Analytics, Revenue Reports, Occupancy Charts, Activity Logs"| Admin
```

## 4. DFD Level 1 (Core Processes & Data Stores)

```mermaid
flowchart TB
    P(["Passenger"])
    A(["Administrator"])

    P1[["1.0\nAuth & Profile\nManagement"]]
    P2[["2.0\nFlight Search &\nSeat Discovery"]]
    P3[["3.0\nTransactional\nBooking Engine"]]
    P4[["4.0\nSimulated Payment\n& E-Ticket"]]
    P5[["5.0\nCancellation &\nRefund Processor"]]
    P6[["6.0\nAdmin Operations\n& Analytics"]]

    D1[("D1: users / passengers")]
    D2[("D2: airlines / airports / aircraft / routes")]
    D3[("D3: flights / flight_seat_inventory")]
    D4[("D4: bookings / booking_seats / offers")]
    D5[("D5: payments / refunds / cancellations")]
    D6[("D6: logs / notifications")]

    P --> P1 --> D1
    P --> P2 --> D3
    D2 --> P2
    P --> P3 --> D4
    D3 <-->|"FOR UPDATE Lock"| P3
    P --> P4 --> D5
    D4 --> P4
    P --> P5 --> D5
    P5 -->|"Release Seats"| D3
    A --> P6 --> D2
    P6 --> D3
    P6 --> D6
```
