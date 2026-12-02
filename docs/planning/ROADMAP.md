# Project Roadmap & Staged Execution Plan

> How we will build the **Railway Ticket Booking System** step by step, from planning to Vercel deployment.

---

## Stage Overview

| Stage | Name | Goal | Status |
| :---: | :--- | :--- | :---: |
| **01** | **Planning, Architecture & Design Docs** | SRS, Architecture, DB Schema, API Spec, UI Flows, Design System, AGENTS & Skills | ✅ Done |
| **02** | **Project Scaffolding & Core Setup** | Initialize `web/` (Next.js + Tailwind + shadcn/ui) and `api/` (Express + TS + Mongoose + Zod) | ⏳ Next |
| **03** | **Authentication & RBAC** | Better Auth in Next.js, JWT verification in Express, `passenger` / `operator` / `admin` guards | ⬜ Pending |
| **04** | **Master Data & Schedules (Operator/Admin)** | Stations, Trains (≤100 seats), Coaches/Seats, Routes with intermediate stops, Date-specific Schedules, Audit Logs | ⬜ Pending |
| **05** | **Train Search & Segment Seat Map** | Public search (`fromOrder < toOrder`), segment fare calculation, live `2 + 2` coach seat map | ⬜ Pending |
| **06** | **3-Min Seat Locking & Booking Flow** | Atomic MongoDB transaction for `SeatLock` (180s TTL), `Booking` (`PENDING_PAYMENT`), checkout countdown UI | ⬜ Pending |
| **07** | **SSLCommerz Payment & Digital Tickets** | SSLCommerz session init, idempotent IPN + Order Validation API, immediate unlock on fail/cancel, Digital Ticket & Email | ⬜ Pending |
| **08** | **Operator Manifests & Admin Dashboard** | Schedule passenger manifests, User/Role management, Revenue/Occupancy reports, Audit Logs UI | ⬜ Pending |
| **09** | **Testing, Security Review & Vercel Deployment** | Concurrency/overlap tests, Zod & RBAC audit, environment setup, deploy `web/` & `api/` to Vercel | ⬜ Pending |

---

## How We Work in Every Stage
1. Inspect existing files before making changes.
2. Explain the stage plan in beginner-friendly terms.
3. Implement only the current stage cleanly (routes → controllers → services → models / UI components).
4. Run TypeScript checks, lint, and tests to verify nothing is broken.
5. Summarize modified files and wait for your approval before moving to the next stage.
