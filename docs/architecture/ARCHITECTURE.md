# System Architecture & Lifecycle Design

This document explains how the **Railway Ticket Booking System** is structured, how its parts communicate securely, and how concurrent bookings and payments are handled.

---

## 1. High-Level System Architecture

We use a **decoupled two-project structure** (`frontend/` and `backend/`) that deploys cleanly to **Vercel**:
- **`frontend/` (Next.js App Router)**: Handles UI rendering, client state (TanStack Query), form validation (React Hook Form + Zod), and user authentication (Better Auth).
- **`backend/` (Express.js REST API)**: Handles all business logic, seat locking, bookings, **SSLCommerz** payment verification, email sending, and MongoDB database access.

### Why Separate Frontend & Backend?
1. **Clear Separation of Concerns**: UI code stays in Next.js; business rules, database transactions, and secret keys (SSLCommerz store password, email API key) stay safely in Express.
2. **Simple Vercel Deployment**: Both folders can be deployed as separate Vercel projects (`frontend` as a Next.js app, `backend` as a Vercel Serverless Function via `api/index.ts`).

```mermaid
flowchart LR
    User["Passenger / Operator / Admin (Browser)"]

    subgraph Vercel_FE["Vercel Project: frontend (Next.js App Router)"]
        UI["Pages & shadcn/ui Components"]
        BA["Better Auth (Session & JWT Issuer)"]
        TQ["TanStack Query + Zod Forms"]
    end

    subgraph Vercel_BE["Vercel Project: backend (Express.js REST API)"]
        AuthMW["JWT & RBAC Middleware"]
        Ctrl["Controllers & Zod Validators"]
        Svc["Domain Services (Lock, Booking, SSLCommerz)"]
        EmailSvc["Email Notification Service"]
    end

    DB[("MongoDB Atlas (Mongoose + Transactions)")]
    PG["SSLCommerz Payment Gateway (IPN / Validation)"]
    Mail["Email Provider (Resend / SMTP)"]

    User -->|"HTTPS"| UI
    UI --> TQ
    UI --> BA
    TQ -->|"REST + Bearer JWT"| AuthMW
    AuthMW --> Ctrl --> Svc
    Svc -->|"Mongoose"| DB
    Svc -->|"Create Payment Session"| PG
    PG -->|"Server-to-Server Webhook"| Ctrl
    Svc --> EmailSvc --> Mail
```

---

## 2. Authentication & Authorization Flow (Better Auth + Express JWT)

Because Better Auth runs in Next.js while our business API runs in Express, we bridge them securely using **JWT verification**:

1. **Login**: The user logs in on Next.js via Better Auth. Better Auth stores a secure HTTP-only session cookie.
2. **Token Issuance**: Next.js requests a short-lived signed JWT from Better Auth's JWT plugin (or a shared-secret token endpoint) containing `userId`, `email`, and `role`.
3. **API Request**: Every protected request from Next.js to Express includes `Authorization: Bearer <jwt>`.
4. **Server-Side Verification**:
   - Express `authenticate` middleware verifies the JWT signature using the shared public key / JWKS / secret.
   - Express `requireRole(['admin', 'operator'])` middleware checks the user's role **from the verified token / database**, never from `req.body.role`.

---

## 3. Solving Concurrent Booking Conflicts

A classic bug in ticket booking systems is **race conditions**: two passengers click "Book Seat KA-1" at the exact same millisecond.

### How We Prevent Double Bookings
We use a **three-layer defense**:

1. **Layer 1 — Temporary Seat Locks (`seat_locks` collection)**:
   - Before paying, a passenger acquires a temporary lock on `[seatId, fromOrder, toOrder)` for **3 minutes (180 seconds)** (`expiresAt`).
   - A MongoDB **TTL index** on `expiresAt` automatically removes expired locks. If SSLCommerz payment fails or is cancelled, the backend also deletes the lock immediately so seats unlock right away.
2. **Layer 2 — MongoDB Multi-Document Transaction (`mongoose.startSession()`)**:
   - Inside a transaction, we query both `seat_locks` (where `expiresAt > now`) and `seat_allocations` (confirmed bookings) for the same `scheduleId` and `seatId`.
   - We check if any existing record has an overlapping segment: `existing.fromOrder < requested.toOrder && requested.fromOrder < existing.toOrder`.
   - If any overlap exists, the transaction aborts with `409 Conflict`.
3. **Layer 3 — Optimistic Concurrency / Schedule Version Check**:
   - Each `Schedule` document can include a `lockVersion` or we use a deterministic `SegmentSlot` / atomic lock insertion inside the transaction so MongoDB serializes conflicting writes on the same schedule/seat.

---

## 4. Booking Lifecycle Diagram

```mermaid
stateDiagram-v2
    [*] --> INITIATED: Passenger selects seats & starts checkout
    INITIATED --> PENDING_PAYMENT: SeatLock created (3-min TTL)
    PENDING_PAYMENT --> EXPIRED: 3-min TTL expires before payment
    PENDING_PAYMENT --> FAILED: SSLCommerz reports failure / cancel (unlocks seat)
    PENDING_PAYMENT --> CONFIRMED: Server verifies SSLCommerz IPN + Validation API
    EXPIRED --> [*]
    FAILED --> [*]
    CONFIRMED --> [*]

    note right of CONFIRMED
        Post-MVP (Phase 2):
        CONFIRMED -> CANCELLED -> REFUNDED
    end note
```

---

## 5. Payment & Idempotent Webhook Lifecycle

**Rule**: Never trust a browser redirect (like `/payment/success?status=paid`). Always confirm bookings from a **server-to-server payment verification**.

```mermaid
sequenceDiagram
    actor P as Passenger
    participant FE as Next.js Frontend
    participant BE as Express Backend
    participant DB as MongoDB
    participant PG as SSLCommerz Gateway

    P->>FE: Click "Proceed to Pay"
    FE->>BE: POST /api/v1/bookings/lock-and-init
    BE->>DB: Transaction: Check overlap & create SeatLock (3m) + Booking (PENDING_PAYMENT) + Payment (INITIATED)
    BE-->>FE: Return bookingId + GatewayPageURL

    FE->>PG: Redirect passenger to SSLCommerz
    P->>PG: Complete or cancel payment

    par Browser Redirect
        PG-->>FE: Redirect to /bookings/[id]/status
        FE->>BE: GET /api/v1/bookings/[id] (checks status)
    and Server IPN (Source of Truth)
        PG->>BE: POST /api/v1/payments/ipn (val_id, tran_id, status)
        BE->>PG: Call SSLCommerz Order Validation API (val_id)
        BE->>DB: Check if tran_id already processed (Idempotency)
        alt Valid payment & Lock still active
            BE->>DB: Transaction: Payment=SUCCEEDED, Booking=CONFIRMED, Create SeatAllocations, Delete SeatLock
            BE->>BE: Generate bookingReference & send Email
            BE-->>PG: 200 OK
        else Payment failed / cancelled
            BE->>DB: Mark Payment=FAILED, Booking=FAILED, Delete SeatLock (unlocks seats)
            BE-->>PG: 200 OK
        else Duplicate IPN
            BE-->>PG: 200 OK (No-op, prevents duplicate tickets)
        end
    end
```

---

## 6. Vercel Serverless Considerations

When deploying Express.js on Vercel:
- **Database Connection Caching**: Reuse the Mongoose connection across warm serverless invocations (`cached.conn`) so we don't exhaust MongoDB Atlas connection limits.
- **No In-Memory State**: Do not store seat locks or rate-limit counters in Node.js memory; store all state in MongoDB.
- **Background Work**: Send confirmation emails inline (awaited or queued) before returning the webhook `200 OK` response, because Vercel serverless functions freeze immediately after sending the HTTP response.
