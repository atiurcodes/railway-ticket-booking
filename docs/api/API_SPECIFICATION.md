# REST API Specification — Railway Ticket Booking System

- **Base URL**: `/api/v1`
- **Auth**: Protected endpoints require `Authorization: Bearer <jwt>` (issued via Better Auth and verified by Express middleware).
- **Validation**: All request bodies, query params, and path params are validated server-side with **Zod**.

---

## 1. Standard Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "SEAT_CONFLICT",
    "message": "One or more selected seats are already locked or booked for this segment.",
    "details": []
  }
}
```

### Standard Status Codes
`200 OK` · `201 Created` · `400 Bad Request` · `401 Unauthorized` · `403 Forbidden` · `404 Not Found` · `409 Conflict` · `500 Internal Server Error`

---

## 2. Health & User Endpoints

| Method | Endpoint | Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | API & MongoDB health check |
| `GET` | `/api/v1/users/me` | Any Auth | Get current authenticated user profile |
| `PATCH` | `/api/v1/users/me` | Any Auth | Update own name or phone |
| `GET` | `/api/v1/admin/users` | `admin` | List users (filterable by role/email) |
| `PATCH` | `/api/v1/admin/users/:id/role` | `admin` | Update user role (`passenger \| operator \| admin`) + audit log |

---

## 3. Master Data Endpoints (Stations, Trains, Coaches, Seats, Routes)

### Stations
| Method | Endpoint | Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/stations` | Public | List active stations (for search dropdowns) |
| `POST` | `/api/v1/stations` | `admin`, `operator` | Create a station (`code`, `name`, `city`) |
| `PATCH` | `/api/v1/stations/:id` | `admin`, `operator` | Update station details or active status |

### Trains, Coaches & Seats (Max 100 Seats per Train)
| Method | Endpoint | Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/trains` | `admin`, `operator` | List all trains |
| `POST` | `/api/v1/trains` | `admin`, `operator` | Create train (`trainNumber`, `name`, `maxSeats <= 100`) |
| `POST` | `/api/v1/trains/:id/coaches` | `admin`, `operator` | Add coach and auto-generate seats (enforces total `<= 100`) |
| `GET` | `/api/v1/trains/:id/seats` | `admin`, `operator` | View coaches and seats of a train |

### Routes
| Method | Endpoint | Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/routes` | `admin`, `operator` | List routes with ordered stops |
| `POST` | `/api/v1/routes` | `admin`, `operator` | Create route with `stops[]` (`stationId`, `stopOrder`, `arrivalOffsetMin`, `departureOffsetMin`, `fareFromStart`) |

---

## 4. Date-Specific Schedules

| Method | Endpoint | Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/schedules` | `admin`, `operator` | List schedules (filter by `journeyDate`, `trainId`) |
| `POST` | `/api/v1/schedules` | `admin`, `operator` | Create date-specific schedule (`trainId`, `routeId`, `journeyDate`, `departureAt`) |
| `PATCH` | `/api/v1/schedules/:id/status` | `admin`, `operator` | Update schedule status (`SCHEDULED \| DEPARTED \| CANCELLED`) |

---

## 5. Train Search & Segment Seat Availability (Public / Passenger)

### `GET /api/v1/search/trains`
Search scheduled trains between two stations on a specific date.
- **Query Params**: `fromStationId`, `toStationId`, `journeyDate` (`YYYY-MM-DD`)
- **Logic**: Matches `schedules` where `fromOrder < toOrder` and calculates:
  - `segmentFare = toStop.fareFromStart - fromStop.fareFromStart`
  - `availableSeatsCount` for `[fromOrder, toOrder)`

### `GET /api/v1/schedules/:id/seat-map`
Returns all seats (up to 100) grouped by coach with real-time status for the requested segment.
- **Query Params**: `fromOrder`, `toOrder`
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "scheduleId": "674f...",
    "segmentFare": 450,
    "coaches": [
      {
        "coachCode": "KA",
        "seats": [
          { "seatId": "674a...", "seatNumber": "KA-1", "status": "AVAILABLE" },
          { "seatId": "674b...", "seatNumber": "KA-2", "status": "LOCKED" },
          { "seatId": "674c...", "seatNumber": "KA-3", "status": "BOOKED" }
        ]
      }
    ]
  }
}
```

---

## 6. Seat Locking & Booking Endpoints

### `POST /api/v1/bookings/lock-and-init` (`passenger`)
Atomically checks segment overlap inside a MongoDB transaction, creates `SeatLock` records, creates a `PENDING_PAYMENT` booking, and initializes a `Payment` record.
- **Request Body**:
```json
{
  "scheduleId": "674f...",
  "fromStationId": "6741...",
  "toStationId": "6742...",
  "seatIds": ["674a...", "674d..."],
  "passengers": [
    { "seatId": "674a...", "name": "Arif Hasan", "age": 26 },
    { "seatId": "674d...", "name": "Nusrat Jahan", "age": 24 }
  ]
}
```
- **Response (`201 Created`)**: Returns `bookingId`, `bookingReference`, `totalAmount` (computed server-side), `lockExpiresAt`, and `paymentUrl` / `paymentId`.
- **Conflict (`409 Conflict`)**: Returned if any requested seat is already locked or booked for an overlapping segment.

### `GET /api/v1/bookings/my` (`passenger`)
List the authenticated passenger's bookings (most recent first).

### `GET /api/v1/bookings/:id` (`passenger`, `operator`, `admin`)
Get full booking details + digital ticket (`bookingReference`, passenger & seat info) for `CONFIRMED` bookings. Passengers can only view their own bookings.

---

## 7. SSLCommerz Payment & IPN Endpoints

### `POST /api/v1/payments/ipn` (SSLCommerz Server-to-Server IPN)
- Receives `tran_id`, `val_id`, `status` from SSLCommerz.
- Calls **SSLCommerz Order Validation API** server-side to verify `VALID` / `VALIDATED` status and matching `amount` + `currency`.
- Checks `val_id` / `tran_id` for idempotency.
- Runs MongoDB transaction:
  1. If valid and `SeatLock` is still active (within 3-minute TTL):
     - Marks `Payment` as `SUCCEEDED`, `Booking` as `CONFIRMED`, generates `bookingReference`.
     - Inserts `SeatAllocation` records for `[fromOrder, toOrder)` and deletes `SeatLock` records.
     - Sends confirmation email with digital ticket details.
  2. If payment failed or cancelled:
     - Marks `Payment` as `FAILED`, `Booking` as `FAILED`, and **immediately deletes `SeatLock` records** so seats unlock right away.

### `POST /api/v1/payments/sslcommerz/callback` (Success / Fail / Cancel Redirect Handler)
Handles browser redirect callbacks from SSLCommerz, triggers/verifies status if IPN hasn't arrived yet (idempotently), unlocks seats immediately on `fail` / `cancel`, and redirects the user to the Next.js `/bookings/[id]/status` page.

---

## 8. Reports & Audit Logs

| Method | Endpoint | Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/operator/schedules/:id/manifest` | `operator`, `admin` | View confirmed passengers & seat allocations for a schedule |
| `GET` | `/api/v1/admin/reports/summary` | `admin` | Total bookings, revenue, occupancy stats by date range |
| `GET` | `/api/v1/admin/audit-logs` | `admin` | Paginated audit trail of admin & operator actions |

---

## 9. Refunds & Cancellations *(Post-MVP / Phase 2)*

> Not active in MVP. Reserved for Phase 2:
- `POST /api/v1/bookings/:id/cancel` (`passenger`) — Cancels booking, deletes `SeatAllocation`, creates `Refund` record.
- `GET /api/v1/admin/refunds` (`admin`) — List and manage refund records.
