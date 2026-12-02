# Milestones — Railway Ticket Booking System

Major checkpoints that verify real, testable progress across the build.

---

| Milestone | Target Stages | Definition of Done (Exit Criteria) |
| :--- | :---: | :--- |
| **M1: Blueprint Complete** | Stage 01 | All `docs/` (product, planning, requirements, architecture, database, api, design) + `AGENTS.md` & skills approved. |
| **M2: Walking Skeleton** | Stages 02–03 | `web/` and `api/` run locally, MongoDB Atlas connects, Better Auth login works, and Express verifies JWT + roles. |
| **M3: Inventory & Search Ready** | Stages 04–05 | Operator/Admin can create stations, trains (≤100 seats), routes, and date-specific schedules; Passengers can search & view segment seat maps. |
| **M4: Booking & SSLCommerz Live** | Stages 06–07 | Concurrent 3-min seat locking passes overlap tests; SSLCommerz sandbox payment confirms bookings idempotently and unlocks seats on fail/cancel. |
| **M5: Operations & Vercel Launch** | Stages 08–09 | Operator manifests, Admin reports/audit logs complete; security/Zod checks pass; `web/` and `api/` deployed to Vercel. |
