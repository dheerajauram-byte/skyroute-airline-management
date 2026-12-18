# SkyRoute Airline Management System — Entity-Relationship Diagram & Normalization

## 1. Mermaid ER Diagram

```mermaid
erDiagram
    USERS ||--o| PASSENGERS : "has_profile (1:1)"
    USERS ||--o{ NOTIFICATIONS : "receives (1:N)"
    USERS ||--o{ ADMIN_ACTIVITY_LOGS : "performs (1:N)"
    USERS ||--o{ CANCELLATIONS : "initiates (1:N)"

    AIRLINES ||--o{ AIRCRAFT : "operates (1:N)"
    AIRLINES ||--o{ FLIGHTS : "schedules (1:N)"

    AIRCRAFT ||--o{ AIRCRAFT_SEATS : "contains (1:N)"
    AIRCRAFT ||--o{ FLIGHTS : "assigned_to (1:N)"

    AIRPORTS ||--o{ ROUTES : "source_for (1:N)"
    AIRPORTS ||--o{ ROUTES : "destination_for (1:N)"

    ROUTES ||--o{ FLIGHTS : "served_by (1:N)"

    FLIGHTS ||--o{ FLIGHT_SEAT_INVENTORY : "allocates (1:N)"
    AIRCRAFT_SEATS ||--o{ FLIGHT_SEAT_INVENTORY : "instantiated_in (1:N)"

    PASSENGERS ||--o{ BOOKINGS : "places (1:N)"
    FLIGHTS ||--o{ BOOKINGS : "booked_for (1:N)"
    BOOKINGS ||--o| BOOKINGS : "linked_return_leg (1:0..1)"

    BOOKINGS ||--o{ BOOKING_PASSENGERS : "lists (1:N)"
    BOOKINGS ||--o{ BOOKING_SEATS : "reserves (1:N)"
    FLIGHT_SEAT_INVENTORY ||--o{ BOOKING_SEATS : "allocated_to (1:N)"
    BOOKING_PASSENGERS ||--o{ BOOKING_SEATS : "assigned_seat (1:1..N)"

    BOOKINGS ||--o{ PAYMENTS : "paid_via (1:N)"
    BOOKINGS ||--o| CANCELLATIONS : "may_have (1:0..1)"
    CANCELLATIONS ||--o| REFUNDS : "triggers (1:0..1)"
    PAYMENTS ||--o{ REFUNDS : "refunded_by (1:N)"

    BOOKINGS ||--o{ BOOKING_OFFERS : "uses (1:N)"
    PROMOTIONAL_OFFERS ||--o{ BOOKING_OFFERS : "applied_in (1:N)"

    USERS {
        int user_id PK
        varchar email UK
        varchar password_hash
        enum role
        boolean is_active
    }
    PASSENGERS {
        int passenger_id PK
        int user_id FK,UK
        varchar first_name
        varchar last_name
        varchar phone
        varchar passport_number UK
        varchar frequent_flyer_no UK
    }
    AIRLINES {
        int airline_id PK
        varchar airline_name
        char iata_code UK
        char icao_code UK
        varchar country
    }
    AIRPORTS {
        int airport_id PK
        varchar airport_name
        char iata_code UK
        varchar city
        varchar country
    }
    AIRCRAFT {
        int aircraft_id PK
        int airline_id FK
        varchar registration_number UK
        varchar model
        int total_seats
    }
    AIRCRAFT_SEATS {
        int aircraft_seat_id PK
        int aircraft_id FK
        varchar seat_number
        enum cabin_class
        enum seat_type
        decimal price_multiplier
    }
    ROUTES {
        int route_id PK
        int source_airport_id FK
        int destination_airport_id FK
        int distance_km
        int estimated_duration_mins
    }
    FLIGHTS {
        int flight_id PK
        varchar flight_number
        int airline_id FK
        int aircraft_id FK
        int route_id FK
        datetime departure_time
        datetime arrival_time
        decimal base_fare
        enum status
    }
    FLIGHT_SEAT_INVENTORY {
        int inventory_id PK
        int flight_id FK
        int aircraft_seat_id FK
        enum cabin_class
        decimal seat_price
        enum status
    }
    CANCELLATION_POLICIES {
        int policy_id PK
        varchar policy_name
        int min_hours_before_departure
        decimal refund_percentage
        decimal flat_cancellation_fee
    }
    BOOKINGS {
        int booking_id PK
        varchar pnr UK
        int passenger_id FK
        int flight_id FK
        int linked_booking_id FK
        int num_passengers
        decimal total_amount
        enum booking_status
        enum payment_status
    }
    BOOKING_PASSENGERS {
        int booking_passenger_id PK
        int booking_id FK
        varchar full_name
        int age
        varchar id_number
    }
    BOOKING_SEATS {
        int booking_seat_id PK
        int booking_id FK
        int flight_id FK
        int inventory_id FK
        int booking_passenger_id FK
        varchar seat_number
        tinyint active_lock
    }
    PAYMENTS {
        int payment_id PK
        int booking_id FK
        varchar transaction_ref UK
        decimal amount
        enum payment_method
        enum payment_status
    }
    CANCELLATIONS {
        int cancellation_id PK
        int booking_id FK,UK
        int cancelled_by_user_id FK
        varchar cancellation_reason
        decimal cancellation_fee
        enum cancellation_status
    }
    REFUNDS {
        int refund_id PK
        int cancellation_id FK,UK
        int payment_id FK
        int booking_id FK
        decimal refund_amount
        varchar refund_transaction_ref UK
    }
    PROMOTIONAL_OFFERS {
        int offer_id PK
        varchar promo_code UK
        enum discount_type
        decimal discount_value
    }
    BOOKING_OFFERS {
        int booking_offer_id PK
        int booking_id FK
        int offer_id FK
        decimal discount_applied
    }
    NOTIFICATIONS {
        int notification_id PK
        int user_id FK
        int booking_id FK
        varchar title
        boolean is_read
    }
    ADMIN_ACTIVITY_LOGS {
        bigint log_id PK
        int admin_user_id FK
        varchar action
        varchar entity_type
        varchar entity_id
    }
```

## 2. Entities, Keys & Cardinalities

| Entity | Primary Key | Foreign Keys | Key Relationships & Cardinality |
|---|---|---|---|
| `users` | `user_id` | — | `1:0..1` with `passengers`; `1:N` with `notifications`, `admin_activity_logs`, `cancellations` |
| `passengers` | `passenger_id` | `user_id` | `1:N` with `bookings` |
| `airlines` | `airline_id` | — | `1:N` with `aircraft`, `flights` |
| `airports` | `airport_id` | — | `1:N` with `routes` (as source and destination) |
| `aircraft` | `aircraft_id` | `airline_id` | `1:N` with `aircraft_seats`, `flights` |
| `aircraft_seats` | `aircraft_seat_id` | `aircraft_id` | `1:N` with `flight_seat_inventory` |
| `routes` | `route_id` | `source_airport_id`, `destination_airport_id` | `1:N` with `flights` |
| `flights` | `flight_id` | `airline_id`, `aircraft_id`, `route_id` | `1:N` with `flight_seat_inventory`, `bookings` |
| `flight_seat_inventory` | `inventory_id` | `flight_id`, `aircraft_seat_id` | `1:N` with `booking_seats` |
| `cancellation_policies` | `policy_id` | — | Configurable rule tiers evaluated during cancellation |
| `bookings` | `booking_id` | `passenger_id`, `flight_id`, `linked_booking_id` | `1:N` with `booking_passengers`, `booking_seats`, `payments`, `booking_offers`; `1:0..1` with `cancellations` |
| `booking_passengers` | `booking_passenger_id` | `booking_id` | `1:N` with `booking_seats` |
| `booking_seats` | `booking_seat_id` | `booking_id`, `flight_id`, `inventory_id`, `booking_passenger_id` | Prevents concurrent double-booking via `UNIQUE(flight_id, inventory_id, active_lock)` |
| `payments` | `payment_id` | `booking_id` | `1:N` with `refunds` |
| `cancellations` | `cancellation_id` | `booking_id`, `cancelled_by_user_id` | `1:0..1` with `refunds` |
| `refunds` | `refund_id` | `cancellation_id`, `payment_id`, `booking_id` | Financial audit record of refund disbursements |
| `promotional_offers` | `offer_id` | — | `M:N` with `bookings` resolved via `booking_offers` |
| `booking_offers` | `booking_offer_id` | `booking_id`, `offer_id` | Resolves `M:N` relationship between `bookings` and `promotional_offers` |
| `notifications` | `notification_id` | `user_id`, `booking_id` | Alerts users on booking, payment, flight, and cancellation events |
| `admin_activity_logs` | `log_id` | `admin_user_id` | Immutable audit trail of administrative and system events |

## 3. Database Normalization (1NF -> 2NF -> 3NF)

1. **First Normal Form (1NF)**:
   - Every table has atomic column values and a well-defined primary key (`user_id`, `flight_id`, `booking_id`, etc.).
   - No repeating groups or multi-valued columns exist: e.g., multiple travelers on one reservation are decomposed into `booking_passengers`, and multiple reserved seats are decomposed into `booking_seats` rather than comma-separated seat strings like `"12A,12B"`.
2. **Second Normal Form (2NF)**:
   - All tables are in 1NF and use single-column surrogate primary keys (`AUTO_INCREMENT`), eliminating partial dependencies on composite primary keys.
   - Where composite natural uniqueness applies (such as `(flight_id, aircraft_seat_id)` in `flight_seat_inventory` or `(booking_id, offer_id)` in `booking_offers`), every non-key attribute depends on the entire candidate key—not a subset (for example, static physical seat attributes like `seat_type` and `row_num` reside in `aircraft_seats`, while per-flight attributes like `seat_price` and `status` reside in `flight_seat_inventory`).
3. **Third Normal Form (3NF)**:
   - No non-key attribute depends transitively on another non-key attribute.
   - *Example 1 (`routes` vs `airports` vs `flights`)*: Airport `city`, `country`, and `airport_name` are stored exclusively in `airports`, not repeated in `routes` or `flights`. `flights` references `route_id` rather than duplicating `distance_km`, `source_airport_id`, and `destination_airport_id`.
   - *Example 2 (`users` vs `passengers`)*: Authentication credentials (`email`, `password_hash`, `role`) live in `users`, while personal travel details (`passport_number`, `frequent_flyer_no`, `phone`) live in `passengers`.
   - *Example 3 (`cancellations` vs `refunds` vs `payments`)*: Cancellation metadata (`cancellation_reason`, `cancellation_fee`, `hours_before_departure`) is separated from financial disbursement records (`refund_amount`, `refund_transaction_ref`, `refund_status`) in `refunds`.
