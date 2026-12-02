---
name: frontend-ui-conventions
description: Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, React Hook Form, Zod, TanStack Query, and Better Auth conventions for this project's frontend.
---

# Frontend UI Conventions

Follow these rules when building pages, components, and hooks in the Next.js frontend:

1. **Stack**:
   - Next.js App Router + TypeScript (strict).
   - Tailwind CSS + `shadcn/ui` components for consistent, accessible UI.
   - `React Hook Form` + `@hookform/resolvers/zod` for all forms.
   - `TanStack Query` for server state, loading/error states, and seat-map polling/refresh.
2. **Authentication (Better Auth)**:
   - Use Better Auth for login/register/session management.
   - Attach the verified JWT (`Authorization: Bearer <token>`) when calling the Express API.
   - Protect `/dashboard`, `/bookings/checkout`, `/operator`, and `/admin` routes based on session & role (while relying on Express for true authorization).
3. **Key UX Rules**:
   - **Seat Map**: Group seats by coach (max 100 total), clearly distinguish `AVAILABLE`, `LOCKED`, and `BOOKED` states, and show live total fare.
   - **3-Minute Checkout Countdown**: Display a clear `MM:SS` countdown timer once seats are locked, informing the user that unpaid seats unlock automatically after 3 minutes.
   - **Digital Ticket**: Display `bookingReference` prominently on `/bookings/[id]/status` and `/dashboard` (no QR code verification flow in MVP).
   - **Responsiveness**: Ensure search, seat selection, and operator/admin tables work cleanly on mobile and desktop.
