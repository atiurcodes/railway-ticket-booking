# Database Design — MongoDB & Mongoose

This document defines the MongoDB collections, relationships, indexes, and concurrency model for the **Railway Ticket Booking System**.

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    USERS ||--o{ SEAT_LOCKS : holds
    USERS ||--o{ PAYMENTS : makes
    USERS ||--o{ AUDIT_LOGS : triggers

    STATIONS ||--o{ ROUTE_STOPS : appears_in
    TRAINS ||--o{ COACHES : has
    COACHES ||--o{ SEATS : contains
    TRAINS ||--o{ ROUTES : runs_on
    TRAINS ||--o{ SCHEDULES : scheduled_as
    ROUTES ||--o{ SCHEDULES : defines_stops

    SCHEDULES ||--o{ SEAT_LOCKS : temporary_holds
    SCHEDULES ||--o{ SEAT_ALLOCATIONS : confirmed_segments
    SCHEDULES ||--o{ BOOKINGS : booked_for

    SEATS ||--o{ SEAT_LOCKS : locked_by
    SEATS ||--o{ SEAT_ALLOCATIONS : allocated_to

    BOOKINGS ||--o{ SEAT_ALLOCATIONS : owns
    BOOKINGS ||--o{ PAYMENTS : paid_via
    PAYMENTS ||--o{ REFUNDS : "refunded_via (Phase 2)"
```

---

## 2. How Date-Specific & Intermediate-Station Inventory Works

Instead of storing an `isBooked: boolean` flag on a `Seat` (which would fail for multiple dates and intermediate stops), we separate **physical seats** from **per-schedule segment usage**:

1. **Physical Layout (`trains` → `coaches` → `seats`)**:
   - A train has up to **100 physical seats** (no seat classes).
2. **Date-Specific Journey (`schedules`)**:
   - A `Schedule` represents **one train on one specific date** (e.g., `Subarna Express` on `2026-12-15`), with a snapshot of its route stops (`stopOrder: 0, 1, 2, ...`).
3. **Segment Usage (`seat_locks` & `seat_allocations`)**:
   - Every lock or confirmed seat stores `(scheduleId, seatId, fromOrder, toOrder)`.
   - To check if `Seat KA-1` is available for a passenger traveling from stop `1` to stop `3` on `scheduleId`:
     - Query `seat_locks` (with `expiresAt > now`) and `seat_allocations` for that `scheduleId` and `seatId` where:
       `fromOrder < 3 AND toOrder > 1`.
     - If **zero** matching documents exist, the seat is `AVAILABLE` for `[1, 3)`.

---

## 3. Collection Schemas & Indexes

### 3.1 `users`
Managed alongside Better Auth user records.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, lowercase |
| `phone` | String | Optional / required at booking |
| `role` | Enum | `'passenger' \| 'operator' \| 'admin'`, default `'passenger'` |
| `isActive` | Boolean | Default `true` |
| `createdAt`, `updatedAt` | Date | Auto timestamps |
- **Indexes**: `{ email: 1 }` (unique)

### 3.2 `stations`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `code` | String | Required, unique, uppercase (e.g., `'DAC'`, `'RAJ'`) |
| `name` | String | Required (e.g., `'Dhaka Kamalapur'`) |
| `city` | String | Required |
| `isActive` | Boolean | Default `true` |
- **Indexes**: `{ code: 1 }` (unique), `{ name: 1 }`

### 3.3 `trains`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `trainNumber` | String | Required, unique (e.g., `'701'`) |
| `name` | String | Required (e.g., `'Subarna Express'`) |
| `maxSeats` | Number | Required, min `1`, max `100` (enforced by schema + service) |
| `departureTime` | String | Optional default departure time (e.g., `'07:00'`) |
| `arrivalTime` | String | Optional default arrival time (e.g., `'13:30'`) |
| `offDays` | String[] | Optional weekly off days (e.g., `['Friday']`) |
| `description` | String | Optional short description of the train |
| `isActive` | Boolean | Default `true` |
- **Indexes**: `{ trainNumber: 1 }` (unique)

### 3.4 `coaches`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `trainId` | ObjectId | Ref `trains`, required |
| `coachCode` | String | Required (e.g., `'KA'`, `'KHA'`) |
| `sortOrder` | Number | Required (1, 2, ...) |
- **Indexes**: `{ trainId: 1, coachCode: 1 }` (unique)

### 3.5 `seats`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `trainId` | ObjectId | Ref `trains`, required |
| `coachId` | ObjectId | Ref `coaches`, required |
| `seatNumber` | String | Required (e.g., `'KA-1'`, `'KA-2'`) |
| `isActive` | Boolean | Default `true` |
- **Indexes**: `{ trainId: 1, seatNumber: 1 }` (unique), `{ coachId: 1 }`

### 3.6 `routes`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required (e.g., `'Dhaka - Rajshahi via Tangail'`) |
| `trainId` | ObjectId | Ref `trains`, required |
| `stops` | Array | Ordered subdocuments (min 2 stops): |
| `stops[].stationId` | ObjectId | Ref `stations`, required |
| `stops[].stopOrder` | Number | `0, 1, 2, ...` |
| `stops[].arrivalOffsetMin` | Number | Minutes from journey start |
| `stops[].departureOffsetMin` | Number | Minutes from journey start |
| `stops[].fareFromStart` | Number | Cumulative fare from stop `0` (BDT) |
- **Indexes**: `{ trainId: 1 }`, `{ 'stops.stationId': 1 }`

### 3.7 `schedules` (Date-Specific Journey)
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `trainId` | ObjectId | Ref `trains`, required |
| `routeId` | ObjectId | Ref `routes`, required |
| `journeyDate` | String | Required, `'YYYY-MM-DD'` |
| `departureAt` | Date | Exact UTC departure timestamp |
| `status` | Enum | `'SCHEDULED' \| 'DEPARTED' \| 'CANCELLED'`, default `'SCHEDULED'` |
| `stopsSnapshot` | Array | Copy of route stops with resolved `arrivalAt` / `departureAt` |
- **Indexes**: `{ trainId: 1, journeyDate: 1 }` (unique), `{ journeyDate: 1, 'stopsSnapshot.stationId': 1 }`

### 3.8 `seat_locks` (Temporary Holds)
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `scheduleId` | ObjectId | Ref `schedules`, required |
| `seatId` | ObjectId | Ref `seats`, required |
| `userId` | ObjectId | Ref `users`, required |
| `bookingId` | ObjectId | Ref `bookings`, required |
| `fromOrder` | Number | Required |
| `toOrder` | Number | Required (`fromOrder < toOrder`) |
| `expiresAt` | Date | Required (**3-minute TTL** expiration time) |
- **Indexes**:
  - `{ expiresAt: 1 }` with `{ expireAfterSeconds: 0 }` (**MongoDB TTL Index** — auto-deletes expired locks)
  - `{ scheduleId: 1, seatId: 1, fromOrder: 1, toOrder: 1 }`

### 3.9 `seat_allocations` (Confirmed Segment Bookings)
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `scheduleId` | ObjectId | Ref `schedules`, required |
| `seatId` | ObjectId | Ref `seats`, required |
| `bookingId` | ObjectId | Ref `bookings`, required |
| `fromOrder` | Number | Required |
| `toOrder` | Number | Required (`fromOrder < toOrder`) |
| `createdAt` | Date | Auto timestamp |
- **Indexes**: `{ scheduleId: 1, seatId: 1, fromOrder: 1, toOrder: 1 }`, `{ bookingId: 1 }`

### 3.10 `bookings`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `bookingReference` | String | Unique (generated on confirmation or creation, e.g., `'BR-20261215-8F3A1C'`) |
| `userId` | ObjectId | Ref `users`, required |
| `scheduleId` | ObjectId | Ref `schedules`, required |
| `fromStationId` | ObjectId | Ref `stations`, required |
| `toStationId` | ObjectId | Ref `stations`, required |
| `fromOrder` | Number | Required |
| `toOrder` | Number | Required |
| `seatIds` | ObjectId[] | Ref `seats`, non-empty |
| `passengers` | Array | `[{ name, age?, gender?, seatId }]` |
| `totalAmount` | Number | Computed **server-side** (`segmentFare × seatCount`) |
| `status` | Enum | `'PENDING_PAYMENT' \| 'CONFIRMED' \| 'FAILED' \| 'EXPIRED' \| 'CANCELLED'` |
| `createdAt`, `updatedAt` | Date | Auto timestamps |
- **Indexes**: `{ bookingReference: 1 }` (unique), `{ userId: 1, createdAt: -1 }`, `{ scheduleId: 1, status: 1 }`

### 3.11 `payments` (Separate from Bookings)
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `bookingId` | ObjectId | Ref `bookings`, required |
| `userId` | ObjectId | Ref `users`, required |
| `amount` | Number | Required |
| `currency` | String | Default `'BDT'` |
| `gateway` | Enum | `'SSLCOMMERZ'` |
| `idempotencyKey` | String | Required, unique (`tran_id` sent to SSLCommerz) |
| `gatewayTransactionId` | String | Unique sparse index (`val_id` / `bank_tran_id` from SSLCommerz) |
| `status` | Enum | `'INITIATED' \| 'SUCCEEDED' \| 'FAILED'` |
| `paidAt` | Date | Set when verified |
| `rawResponse` | Mixed | Sanitized gateway metadata |
- **Indexes**: `{ idempotencyKey: 1 }` (unique), `{ gatewayTransactionId: 1 }` (unique, sparse), `{ bookingId: 1 }`

### 3.12 `refunds` *(Post-MVP / Phase 2 Design)*
> Not implemented in MVP; reserved for Phase 2 if cancellations are enabled later.
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `bookingId` | ObjectId | Ref `bookings`, required |
| `paymentId` | ObjectId | Ref `payments`, required |
| `amount` | Number | Calculated server-side based on refund policy |
| `reason` | String | Optional |
| `status` | Enum | `'REQUESTED' \| 'PROCESSED' \| 'REJECTED'` |
| `processedAt` | Date | Timestamp |

### 3.13 `audit_logs`
| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `_id` | ObjectId | Primary key |
| `actorId` | ObjectId | Ref `users`, required |
| `actorRole` | String | `'admin' \| 'operator'` |
| `action` | String | e.g., `'CREATE_SCHEDULE'`, `'CREATE_STATION'`, `'UPDATE_USER_ROLE'` |
| `entityType` | String | e.g., `'Schedule'`, `'Booking'`, `'User'` |
| `entityId` | ObjectId | Target document ID |
| `metadata` | Mixed | Non-sensitive summary of changes |
| `createdAt` | Date | Auto timestamp |
- **Indexes**: `{ createdAt: -1 }`, `{ entityType: 1, entityId: 1 }`
