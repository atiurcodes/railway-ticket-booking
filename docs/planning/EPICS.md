# Epics — Railway Ticket Booking System

High-level feature groups (Epics) for the MVP, organized by user value.

---

| Epic ID | Epic Name | Owner Roles | Description |
| :--- | :--- | :--- | :--- |
| **EPIC-01** | **Project Setup & Core Infrastructure** | All | `web/` (Next.js + Tailwind + shadcn/ui) and `api/` (Express + TS + Mongoose + Zod) setup, Vercel readiness. |
| **EPIC-02** | **Authentication & Role-Based Access** | `passenger`, `operator`, `admin` | Better Auth login/register, JWT issuance, Express JWT verification & `requireRole` middleware. |
| **EPIC-03** | **Railway Master Data & Scheduling** | `operator`, `admin` | Stations, Trains (≤100 seats, no seat class), Coaches/Seats, Routes with intermediate stops, Date-specific Schedules. |
| **EPIC-04** | **Train Search & Segment Seat Map** | `passenger` (Public) | Search by `fromStation`, `toStation`, `journeyDate` (`fromOrder < toOrder`), segment fare, live `2 + 2` seat map. |
| **EPIC-05** | **3-Min Seat Lock & Booking Checkout** | `passenger` | Atomic MongoDB transaction for `SeatLock` (180s TTL), `PENDING_PAYMENT` booking, and `03:00` countdown UI. |
| **EPIC-06** | **SSLCommerz Payment & Digital Ticket** | `passenger` | SSLCommerz session init, idempotent IPN + Order Validation API, immediate unlock on fail/cancel, digital ticket (`bookingReference`) & email. |
| **EPIC-07** | **Operations, Admin Reports & Audit Logs** | `operator`, `admin` | Schedule passenger manifests, user/role management, revenue/occupancy summary reports, and audit trail. |
