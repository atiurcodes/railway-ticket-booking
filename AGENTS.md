# AGENTS.md — Railway Ticket Booking System

> Project-level rules and conventions for AI coding agents working in this repository.

## 1. Project Overview
Independent, production-minded **Railway Ticket Booking System** inspired by Bangladesh Railway.
- **Blueprint Docs** (always consult before implementing):
  - [docs/product/PRODUCT_DISCOVERY.md](./docs/product/PRODUCT_DISCOVERY.md)
  - [docs/planning/ROADMAP.md](./docs/planning/ROADMAP.md)
  - [docs/requirements/SRS.md](./docs/requirements/SRS.md)
  - [docs/architecture/ARCHITECTURE.md](./docs/architecture/ARCHITECTURE.md)
  - [docs/database/DATABASE_DESIGN.md](./docs/database/DATABASE_DESIGN.md)
  - [docs/api/API_SPECIFICATION.md](./docs/api/API_SPECIFICATION.md)
  - [docs/design/UI_AND_USER_FLOWS.md](./docs/design/UI_AND_USER_FLOWS.md)
  - [docs/design/DESIGN_SYSTEM.md](./docs/design/DESIGN_SYSTEM.md)
  - [docs/design/DESIGN_PROMPTS.md](./docs/design/DESIGN_PROMPTS.md)

## 2. Finalized Scope (MVP)
- **Roles (3)**: `passenger`, `operator`, `admin`.
  - `operator`: manages stations, trains, coaches/seats, routes, date-specific schedules, and views manifests.
  - `admin`: all operator capabilities + user/role management, system reports, and audit logs.
  - `passenger`: searches trains, views segment seat map, locks/books seats, pays via SSLCommerz, views digital tickets (`bookingReference`).
- **Constraints**:
  - Max **100 seats per train**, **no seat classes**, **no per-person ticket limit**.
  - **No** cancellations, **no** refunds, **no** waitlist, and **no** QR ticket verification in MVP.
  - **3-minute (180s)** temporary seat lock TTL; seats unlock immediately on payment failure/cancellation/timeout.
  - **Segment-based pricing**: `toStop.fareFromStart - fromStop.fareFromStart`.

## 3. Technology Stack
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query, Better Auth.
- **Backend**: Node.js, Express.js, TypeScript, Zod, Mongoose (MongoDB Atlas).
- **Payments**: SSLCommerz (server-side IPN + Order Validation API).
- **Deployment**: Vercel (`frontend/` or `web/` + `backend/` or `api/`).

## 4. Non-Negotiable Engineering Rules
1. Use **strict TypeScript**; avoid unnecessary `any`.
2. **Validate all inputs on the server** with Zod before touching the database.
3. **Never trust client-supplied roles, prices, or payment statuses.** Always derive `role` from verified JWT/DB, compute `totalAmount` on the server, and confirm bookings only after server-side SSLCommerz validation.
4. **Prevent double bookings**: Use MongoDB transactions + `[fromOrder, toOrder)` segment overlap checks across `seat_locks` and `seat_allocations`.
5. **Idempotency**: Duplicate SSLCommerz IPN/callbacks must never create duplicate bookings or seat allocations.
6. **Separation of concerns**: Keep routes thin; put business logic in `services/` and DB schemas in `models/`.
7. **Security**: Never expose secrets or `.env` values to the client. Record admin/operator mutations in `audit_logs`.
