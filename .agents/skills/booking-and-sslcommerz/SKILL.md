---
name: booking-and-sslcommerz
description: Domain rules for date-specific schedules, intermediate-station segment overlap, 3-minute seat locks, and idempotent SSLCommerz verification.
---

# Booking, Seat Locking & SSLCommerz Rules

Follow these exact invariants for all search, seat-map, locking, booking, and payment code:

1. **Date-Specific Inventory**:
   - Availability is always scoped to a `Schedule` (`trainId` + `journeyDate`), never to a `Train` alone.
   - A train's total seats across all coaches must never exceed `100`. No seat classes exist in MVP.
2. **Intermediate-Station Segment Overlap**:
   - Every lock and allocation covers a half-open stop interval `[fromOrder, toOrder)` where `fromOrder < toOrder`.
   - Two intervals `[a1, b1)` and `[a2, b2)` conflict if and only if `a1 < b2 && a2 < b1`.
   - Segment fare is always computed server-side: `(toStop.fareFromStart - fromStop.fareFromStart) * seatIds.length`.
3. **3-Minute Temporary Seat Lock**:
   - `seat_locks` expire **180 seconds (3 minutes)** after creation (`expiresAt` with MongoDB TTL index `expireAfterSeconds: 0`).
   - Always check `expiresAt > new Date()` in queries (MongoDB TTL cleanup runs periodically, not instantaneously).
   - Inside a Mongoose transaction (`mongoose.startSession()`), verify zero overlapping `seat_locks` and zero overlapping `seat_allocations` before inserting locks; return `409 Conflict` if any overlap exists.
4. **SSLCommerz Payment & Idempotency**:
   - Store payments in `payments` separate from `bookings`.
   - Never confirm a booking from a frontend redirect. Only confirm after calling **SSLCommerz Order Validation API** (`val_id`) and verifying `amount`, `currency`, and `status`.
   - Use `idempotencyKey` (`tran_id`) and `gatewayTransactionId` (`val_id`, unique sparse index) so duplicate IPN/callbacks are safe no-ops (`200 OK`).
   - On payment failure or cancellation, immediately delete the `seat_locks` for that booking and mark `Payment = FAILED`, `Booking = FAILED`.
