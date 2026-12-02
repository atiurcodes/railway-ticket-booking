# Task Breakdown — Railway Ticket Booking System

Concrete, stage-by-stage checklist of engineering tasks.

---

### Stage 02 — Project Scaffolding & Core Setup
- [ ] Initialize `api/` (Node.js, Express, TypeScript, Mongoose, Zod, CORS, Helmet, `api/index.ts` Vercel entry)
- [ ] Initialize `web/` (Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query)
- [ ] Configure `.env.example` files for both `api/` and `web/`
- [ ] Verify `/api/v1/health` connects to MongoDB Atlas

### Stage 03 — Authentication & RBAC
- [ ] Set up Better Auth in `web/` (`/login`, `/register`, session + JWT plugin)
- [ ] Create `User` model & `authenticate` + `requireRole` middleware in `api/`
- [ ] Build `/api/v1/users/me` and `/api/v1/admin/users` endpoints

### Stage 04 — Master Data & Schedules (`operator`, `admin`)
- [ ] Models & CRUD: `Station`, `Train` (enforce `maxSeats <= 100`), `Coach`, `Seat`, `Route`
- [ ] `Schedule` model & endpoints (date-specific `journeyDate` + `stopsSnapshot`)
- [ ] `AuditLog` helper recording all operator/admin mutations

### Stage 05 — Train Search & Segment Seat Map
- [ ] `GET /api/v1/search/trains` (`fromOrder < toOrder`, `segmentFare`)
- [ ] `GET /api/v1/schedules/:id/seat-map` (segment overlap check across `seat_locks` & `seat_allocations`)
- [ ] Frontend `/` search card, `/search` results, and `/schedules/[id]/seats` `2 + 2` coach grid

### Stage 06 — 3-Minute Seat Locking & Checkout
- [ ] `SeatLock` model with 180s TTL index (`expiresAt`)
- [ ] `POST /api/v1/bookings/lock-and-init` inside Mongoose transaction
- [ ] Frontend `/bookings/checkout` with `03:00` countdown timer & passenger forms

### Stage 07 — SSLCommerz Payment & Digital Tickets
- [ ] `Payment` model (separate from `Booking`, unique `idempotencyKey` & sparse `gatewayTransactionId`)
- [ ] SSLCommerz session init + `/api/v1/payments/ipn` (Order Validation API) + `/api/v1/payments/sslcommerz/callback`
- [ ] Immediate seat unlock on fail/cancel; `/bookings/[id]/status` & `/dashboard` digital ticket (`bookingReference`)

### Stage 08 — Operator & Admin Dashboards
- [ ] `GET /api/v1/operator/schedules/:id/manifest`
- [ ] `GET /api/v1/admin/reports/summary` & `GET /api/v1/admin/audit-logs`
- [ ] Frontend `/operator` and `/admin` UIs

### Stage 09 — Testing, Security Review & Vercel Deployment
- [ ] Test concurrent seat-lock conflicts & intermediate-station non-overlapping bookings
- [ ] Audit Zod validation, RBAC guards, and env var isolation
- [ ] Deploy `api/` and `web/` to Vercel
