# Design System — Railway Ticket Booking System

> A clean, trustworthy, Bangladesh Railway-inspired visual system built with **Tailwind CSS** and **shadcn/ui**.

---

## 1. Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Primary (Railway Green)** | `#006A4E` | Primary buttons, navbar accents, active coach tabs, brand identity |
| **Primary Hover** | `#00533D` | Hover state for primary actions |
| **Accent (Signal Gold)** | `#D97706` | Highlights, fare badges, active step indicators, seat-lock timer warning |
| **Background** | `#F8FAFC` | Page canvas (soft slate-white for clean readability) |
| **Surface / Card** | `#FFFFFF` | Cards, search widget, ticket summary, modals |
| **Text Primary** | `#0F172A` | Headings, station names, seat numbers |
| **Text Muted** | `#64748B` | Secondary labels, journey duration, helper text |
| **Border** | `#E2E8F0` | Card borders, table dividers, input outlines |

### Seat Map Status Colors
| State | Background | Border | Text | Meaning |
| :--- | :--- | :--- | :--- | :--- |
| `AVAILABLE` | `#ECFDF5` | `#10B981` | `#065F46` | Clickable, free for this segment |
| `SELECTED` | `#006A4E` | `#00533D` | `#FFFFFF` | Currently picked by this user |
| `LOCKED` | `#FEF3C7` | `#F59E0B` | `#92400E` | Held by another user (3-min TTL) |
| `BOOKED` | `#FEE2E2` | `#EF4444` | `#991B1B` | Confirmed for an overlapping segment |

---

## 2. Typography
- **Primary Font**: `Inter` or `Plus Jakarta Sans` (via `next/font/google`).
- **Monospace Font**: `JetBrains Mono` for `bookingReference` (e.g., `BR-20261215-8F3A1C`), train numbers, seat codes (`KA-12`), and the `03:00` countdown timer.

---

## 3. Key Layout & Component Guidelines
1. **Home Hero + Search Card**:
   - Clean railway-themed header with an elevated floating search card (`From Station`, `To Station`, `Journey Date`, `Search Trains`).
2. **Seat Map Grid (Max 100 Seats)**:
   - Coach tabs (`KA`, `KHA`, etc.) at the top.
   - Realistic `2 + 2` aisle layout (2 seats left, center aisle gap, 2 seats right) inside each coach, plus a sticky summary sidebar/bottom bar on mobile.
3. **3-Minute Lock Countdown Banner**:
   - Sticky top/card banner in checkout showing `MM:SS` remaining; turns amber/red under `00:45`.
4. **Digital Ticket Card**:
   - Boarding-pass style card with dashed divider, `bookingReference` in monospace, route timeline (`From → To`), passenger/seat list, and a print-friendly button.
5. **Operator & Admin Dashboards**:
   - Clean sidebar + data tables (`shadcn/ui` Table, Dialog, Badge) with mobile-responsive drawer navigation.
