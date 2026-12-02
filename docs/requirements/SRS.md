# Software Requirements Specification (SRS) — Railway Ticket Booking System

> **Note:** This is an independent full-stack educational/portfolio project inspired by Bangladesh Railway. It is not an official Bangladesh Railway integration.

---

## 1. Project Overview & Vision

The **Railway Ticket Booking System** is a modern, responsive, full-stack web application that allows passengers to search trains between stations on specific dates, inspect real-time seat availability (including intermediate-station segments), lock seats temporarily, pay securely via **SSLCommerz**, and receive digital tickets via email.

### Technology Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query |
| **Backend** | Node.js, Express.js, TypeScript, REST API |
| **Database** | MongoDB, Mongoose |
| **Authentication** | Better Auth (frontend session) + JWT verification (frontend-to-backend) + RBAC |
| **Utilities** | Email notifications, **SSLCommerz** Payment Gateway integration |
| **Deployment** | Vercel (separate `frontend/` and `backend/` projects, or serverless API) |

---

## 2. User Roles & Permissions Matrix

The system supports **three (3)** user roles. Roles are always enforced on the **server side**; client-supplied roles are never trusted.

| Capability / Module | `passenger` | `operator` | `admin` |
| :--- | :---: | :---: | :---: |
| Register / Login / Manage Own Profile | ✅ | ✅ | ✅ |
| Search Trains & View Seat Availability | ✅ | ✅ | ✅ |
| Lock Seats & Create Bookings | ✅ | ❌ | ❌ |
| Pay for Bookings & View Own Digital Tickets | ✅ | ❌ | ❌ |
| View Schedules & Passenger Manifests | ❌ | ✅ | ✅ |
| Manage Stations, Trains, Routes, Coaches, Seats | ❌ | ✅ | ✅ |
| Create / Update Train Schedules (Date-Specific) | ❌ | ✅ | ✅ |
| Manage Users & Assign Roles | ❌ | ❌ | ✅ |
| View Audit Logs & System Reports | ❌ | Limited | ✅ |

---

## 3. Functional Requirements (FR)

### 3.1 Authentication & User Management
- **FR-01**: Users can register with name, email, phone number, and password, and log in securely via Better Auth.
- **FR-02**: Every new registration defaults to the `passenger` role. Only an `admin` can promote/demote users to `operator` or `admin`.
- **FR-03**: The Next.js frontend obtains a signed JWT (or verified session token) and sends it in the `Authorization: Bearer <token>` header to the Express backend.
- **FR-04**: Express middleware verifies the JWT signature and checks the user's role in the database/token claims before executing protected routes.

### 3.2 Stations, Trains, Routes, Coaches & Seats (Master Data)
- **FR-05 (Stations)**: Admins and Operators can create, update, list, and deactivate railway stations (with unique station code, name, city).
- **FR-06 (Trains)**: Admins and Operators can manage trains (unique train number, name, total seat capacity **≤ 100 seats**, active status).
- **FR-07 (Routes & Intermediate Stations)**: Admins and Operators can define a route as an ordered list of stops (`stopOrder: 0, 1, 2, ...`), each linked to a Station, with cumulative distance/fare and arrival/departure offsets.
- **FR-08 (Coaches & Seats)**: Each train has one or more coaches (e.g., `KA`, `KHA`), and each coach contains numbered seats (e.g., `KA-1` to `KA-50`), totaling **at most 100 seats per train**. There are **no seat classes** in the MVP (all seats on a journey share the same per-segment fare).

### 3.3 Date-Specific Schedules
- **FR-09**: Admins and Operators can schedule a train on a specific departure date (`journeyDate`, e.g., `2026-12-15`) using a defined route.
- **FR-10**: Seat availability is strictly tied to a specific **Schedule** (train + date), never to a generic train template.
- **FR-11**: Each schedule stores the resolved stop timestamps and base segment fares for that date.

### 3.4 Train Search & Segment-Based Seat Availability
- **FR-12**: Passengers can search schedules by `fromStation`, `toStation`, and `journeyDate`.
- **FR-13**: The search only returns active schedules where `fromStation` appears **before** `toStation` on the route (`fromOrder < toOrder`).
- **FR-14**: When a passenger selects a schedule, the system returns all seats (up to 100) with their real-time status (`AVAILABLE`, `LOCKED`, `BOOKED`) **for that specific `[fromOrder, toOrder)` segment**.

### 3.5 Temporary Seat Locking & Concurrent Booking Prevention
- **FR-15**: When a passenger selects one or more available seats and proceeds to checkout, the backend creates a temporary **SeatLock** (**3-minute / 180-second TTL**) for those seats on `[fromOrder, toOrder)`.
- **FR-16**: There is **no per-person ticket limit** in the MVP (a passenger may lock/book any number of available seats).
- **FR-17**: If two passengers attempt to lock or book the same seat for overlapping segments at the same time, the database atomic check/transaction allows only one to succeed and rejects the other with a `409 Conflict` error.
- **FR-18**: If payment does not succeed within **3 minutes** (or if payment fails/is cancelled), the seat lock expires or is released immediately so the seats become available again.

### 3.6 Booking, Payment (SSLCommerz) & Digital Ticket Generation
- **FR-19**: A booking starts in `PENDING_PAYMENT` state while the passenger's 3-minute seat lock is active.
- **FR-20**: Payment records are stored in a separate `payments` collection linked to the booking.
- **FR-21**: Booking confirmation **only** occurs after the backend verifies a successful payment via **SSLCommerz IPN / server-side validation API** (never from a frontend redirect alone).
- **FR-22**: Duplicate payment callbacks/webhooks for the same transaction must be **idempotent** (must not create duplicate bookings or tickets).
- **FR-23**: Upon payment confirmation:
  - Booking status becomes `CONFIRMED`.
  - A unique `bookingReference` (e.g., `BR-20261215-8F3A1C`) is generated for the digital ticket.
  - Seat locks are converted into permanent confirmed seat allocations for `[fromOrder, toOrder)`.
  - An email notification with the digital ticket details is sent to the passenger.

### 3.7 Refunds & Cancellations *(Post-MVP / Future Scope)*
- **FR-24 (Future)**: In the current MVP, **cancellations and refunds are disabled** (per simplified scope).
- **FR-25 (Future)**: When enabled in Phase 2, passengers will be able to cancel a `CONFIRMED` booking before departure, releasing the seat segment `[fromOrder, toOrder)` and creating a `Refund` record linked to the `Payment` record with time-based refund rules.

---

## 4. Non-Functional Requirements (NFR)

| Category | Requirement |
| :--- | :--- |
| **Security** | Strict TypeScript; Zod validation on all API inputs; server-side RBAC; no secrets exposed to client; idempotent SSLCommerz IPN/validation; audit logs for admin/operator actions. |
| **Concurrency & Integrity** | Atomic MongoDB operations / transactions for seat locking and booking confirmation; zero double-bookings for overlapping segments. |
| **Performance** | Search and seat-map endpoints should respond within `< 300ms` under normal load (with up to 100 seats per train, seat-map queries are lightweight). |
| **Usability & Accessibility** | Responsive UI (mobile-first seat map & digital ticket view), clear loading/error states, accessible form controls (`shadcn/ui` + React Hook Form). |
| **Maintainability** | Modular layered backend (`routes → controllers → services → models`), shared Zod schemas/types where appropriate, clean separation of concerns. |
| **Deployment** | Stateless Express API + Next.js App Router compatible with **Vercel** serverless/edge deployment. |

---

## 5. User Stories

1. **Passenger — Search & Seat Selection**: *"As a passenger, I want to search trains between Dhaka and Rajshahi on a specific date and see which of the 100 seats are available for my journey segment so I can pick my preferred seats."*
2. **Passenger — Safe Checkout**: *"As a passenger, I want my selected seats to be temporarily held for a few minutes while I pay so nobody else can steal them mid-checkout."*
3. **Passenger — Digital Ticket**: *"As a passenger, after my payment is verified, I want a digital ticket with a unique booking reference on my dashboard and in my email."*
4. **Operator — Operations & Scheduling**: *"As an operator, I want to manage stations, trains, routes, and date-specific schedules and view passenger manifests."*
5. **Admin — User & System Oversight**: *"As an admin, I want to manage users/roles, view reports, and inspect an audit trail of administrative changes to ensure system integrity."*

---

## 6. Key Business Rules & Edge Cases

1. **Date-Specific Inventory**: A train running on `2026-12-15` and `2026-12-16` has two completely independent `Schedule` documents. Booking Seat `KA-1` on Dec 15 does not affect Dec 16.
2. **Intermediate-Station Segment Overlap Rule**:
   - Suppose a route has stops: `0: Dhaka`, `1: Tangail`, `2: Ishwardi`, `3: Rajshahi`.
   - A journey from `fromOrder` to `toOrder` occupies the half-open interval `[fromOrder, toOrder)`.
   - Two bookings `[a1, b1)` and `[a2, b2)` **overlap** if and only if:
     $$\text{max}(a_1, a_2) < \text{min}(b_1, b_2) \iff (a_1 < b_2 \text{ AND } a_2 < b_1)$$
   - **Valid non-overlapping example**: Passenger A books Dhaka → Tangail `[0, 1)`. Passenger B books Tangail → Rajshahi `[1, 3)`. Since `0 < 3` is true but `1 < 1` is false, they do **not** overlap! Both can use the exact same seat.
   - **Invalid overlapping example**: Passenger A books Dhaka → Ishwardi `[0, 2)`. Passenger B tries to book Tangail → Rajshahi `[1, 3)`. Since `0 < 3` and `1 < 2`, they **overlap** → Passenger B is blocked.
3. **Seat Capacity Cap**: Total seats across all coaches of a train must be `<= 100`.
4. **Lock Expiration Edge Case**: If a user's lock expires *after* they open the payment page but *before* payment completes, and another user locks/books that seat, the late payment must **not** confirm a double-booked seat (system must flag for manual resolution / refund in Phase 2, or reject lock-expired payment before gateway redirect).
5. **Duplicate Webhook Edge Case**: Payment gateways often retry IPN/callbacks. Checking `gatewayTransactionId` / `idempotencyKey` uniquely ensures a booking is confirmed only once.

---

## 7. MVP vs. Future Features

| Feature | MVP (Current Scope) | Future (Phase 2+) |
| :--- | :---: | :---: |
| 3 Roles (`admin`, `operator`, `passenger`) | ✅ | — |
| Stations, Trains (≤100 seats), Coaches, Seats | ✅ | — |
| Routes with Intermediate Stations | ✅ | — |
| Date-Specific Schedules | ✅ | — |
| Segment-Aware Search & Seat Map | ✅ | — |
| Temporary Seat Locking (3-min TTL) | ✅ | — |
| Booking + SSLCommerz Payment Verification (Separate Collections) | ✅ | — |
| Digital Ticket (Booking Reference) + Email Notification | ✅ | — |
| Audit Trail for Admin/Operator Actions | ✅ | — |
| QR Ticket Verification Flow | ❌ *(Excluded)* | — |
| Seat Classes (AC, Snigdha, Shovan, etc.) | ❌ | ✅ |
| Ticket Cancellation & Automated Refunds | ❌ | ✅ |
| Waitlist / Auto-Upgrade | ❌ | ✅ |
| Per-Person Ticket Limit | ❌ | ✅ |
| SMS Notifications / Multi-language (BN/EN) | ❌ | ✅ |

---

## 8. Finalized Business Decisions & Remaining Open Item

### Finalized Decisions
1. **QR Ticket Verification**: Removed completely from the project scope.
2. **Operator Permissions**: `operator` can perform all operational and master-data management tasks (stations, trains, routes, schedules, manifests), while `admin` additionally manages users/roles and system-wide admin reports/audit logs.
3. **Payment Gateway**: **SSLCommerz** (sandbox for development, live credentials for production).
4. **Seat Lock Duration**: **3 minutes (180 seconds)**. If payment does not succeed within 3 minutes (or fails/is cancelled), the lock expires/releases and seats unlock automatically.
5. **Intermediate Segment Pricing**: Cumulative `fareFromStart` per route stop (`toStop.fareFromStart - fromStop.fareFromStart`).

### Remaining Open Item
- **Email Provider**: Confirm whether to use **Resend** (recommended for Vercel) or **Nodemailer (SMTP / Mailtrap)** for sending digital ticket emails. (Defaulting to Resend with an abstract email service if not specified.)
