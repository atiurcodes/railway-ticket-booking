# Design Prompts — Full Project UI Blueprint

> Page-by-page UI/UX design prompts aligned with [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) and [UI_AND_USER_FLOWS.md](./UI_AND_USER_FLOWS.md) for the **Railway Ticket Booking System**.

---

## Global Design Rules (Apply to All Pages)
- **Theme**: Clean Bangladesh Railway-inspired aesthetic (`#006A4E` Railway Green primary, `#D97706` Signal Gold accents, `#F8FAFC` page canvas, `#FFFFFF` cards, `#E2E8F0` borders).
- **Typography**: `Inter` / `Plus Jakarta Sans` for UI text; `JetBrains Mono` for `bookingReference`, train numbers, seat codes (`KA-12`), and the `03:00` countdown timer.
- **Navigation**: Sticky top navbar with brand logo, primary links (`Search Trains`, `My Tickets`), and role-aware links (`Operator Panel`, `Admin Panel`) + Auth actions (`Login` / `Register` / User menu). Mobile-friendly hamburger drawer.
- **Components**: Built with `shadcn/ui` + Tailwind CSS; clear loading skeletons, empty states, and inline Zod validation errors.

---

## 1. Home Page (`/`)
**Prompt**:
> Design a welcoming, high-trust railway booking landing page. Include a compact hero banner in Railway Green (`#006A4E`) with subtle geometric rail-track line art, a headline ("Book Your Train Journey Across Bangladesh"), and an elevated white search card overlapping the bottom of the hero. Inside the search card, place a 4-column responsive form: `From Station` (searchable combobox), `To Station` (searchable combobox), `Journey Date` (date picker, today+), and a bold `Search Trains` button. Below the hero, add a 3-card "How It Works" strip (1. Search Route & Date, 2. Pick Your Seat with 3-Min Hold, 3. Pay Safely via SSLCommerz) and a footer.

---

## 2. Train Search Results (`/search`)
**Prompt**:
> Design a clean search results page with a collapsible top summary bar showing `From → To` and `Journey Date` (with a quick "Modify Search" toggle). List matching scheduled trains as horizontal cards (`#FFFFFF`, `1px` border). Each card shows: Train Name & monospace Train Number badge, Departure time → Duration → Arrival time (with station codes), Segment Fare (`৳ 450`), Available Seats pill (e.g., `42 seats available`), and a `Select Seats` primary button. Include empty state ("No trains scheduled for this route and date") and skeleton loaders.

---

## 3. Interactive Seat Map (`/schedules/[id]/seats`)
**Prompt**:
> Design a responsive seat selection page split into a main **Coach Seat Map** (left, 2/3 width) and a sticky **Booking Summary** panel (right, 1/3 width; bottom sticky bar on mobile). At the top, show a route segment header (`Dhaka → Rajshahi • 15 Dec 2026`) and **Coach Tabs** (`KA`, `KHA`, up to 100 total seats). Render a legend (`Available` green, `Selected` dark green, `Locked` amber, `Booked` red) and a realistic `2 + 2` aisle grid of seats with monospace labels (`KA-1`, `KA-2`, etc.). Clicking an available seat toggles selection with no per-person seat limit. The summary panel lists selected seats, per-seat segment fare, total amount, and a `Continue to Checkout` button.

---

## 4. Checkout & 3-Minute Lock (`/bookings/checkout`)
**Prompt**:
> Design a focused checkout page with a prominent **3-Minute Seat Lock Countdown Banner** (`03:00` in monospace) that turns amber/red under `00:45` and explains that unpaid seats unlock automatically if time expires. On the left, render a dynamic form (one card per selected seat) asking for Passenger Name (required) and Age (optional). On the right, show the Journey & Fare Breakdown card (`Train`, `Segment`, `Seats`, `Total BDT`) and a `Pay with SSLCommerz` primary button. Disable submission if the timer hits `00:00` and show a clear "Lock Expired — Search Again" action.

---

## 5. Payment Status & Digital Ticket (`/bookings/[id]/status`)
**Prompt**:
> Design a payment outcome and digital ticket page with three clear states:
> 1. **Confirmed**: Green success banner + a boarding-pass style **Digital Ticket Card** with a dashed divider, prominent monospace `bookingReference` (`BR-20261215-8F3A1C`), route timeline (`From → To`), journey date/time, passenger & seat table, total paid (`SSLCommerz`), and a `Print Ticket` button. (No QR verification UI.)
> 2. **Pending / Verifying**: Spinner with "Verifying your payment with SSLCommerz..." while polling status.
> 3. **Failed / Cancelled / Expired**: Clear alert explaining that payment was not completed and seats were immediately unlocked, with a `Search Trains Again` button.

---

## 6. Passenger Dashboard (`/dashboard`)
**Prompt**:
> Design a clean passenger portal showing profile summary at the top and a **My Bookings** list/table below. Filter tabs: `All`, `Confirmed`, `Pending/Failed`. Each booking card shows `bookingReference`, Train Name, `From → To`, `Journey Date`, Seat numbers, Total Paid, Status badge, and a `View Ticket` button linking to `/bookings/[id]/status`.

---

## 7. Authentication Pages (`/login`, `/register`)
**Prompt**:
> Design centered, minimal auth cards (`max-w-md`) on `#F8FAFC` background with the Railway Green brand header.
> - `/login`: Email, Password, inline Zod errors, `Sign In` button, link to `/register`.
> - `/register`: Full Name, Email, Phone Number, Password, Confirm Password, `Create Account` button.

---

## 8. Operator Workspace (`/operator`)
**Prompt**:
> Design a clean sidebar-layout operations dashboard accessible to `operator` and `admin` roles. Sidebar tabs:
> 1. **Stations**: Searchable table + `Add Station` modal (`code`, `name`, `city`, active toggle).
> 2. **Trains & Seats**: Train list + `Create Train` modal (`maxSeats <= 100`) + Coach/Seat generator drawer (`KA`, `KHA`).
> 3. **Routes**: Route builder allowing ordered intermediate stops (`stopOrder`, `station`, `arrivalOffsetMin`, `departureOffsetMin`, `fareFromStart`).
> 4. **Schedules**: Date-specific schedule table (filter by date/train) + `Create Schedule` modal + status updater (`SCHEDULED`, `DEPARTED`, `CANCELLED`).
> 5. **Passenger Manifest**: Select a schedule to view confirmed bookings, passenger names, and occupied seat segments.

---

## 9. Admin Dashboard (`/admin`)
**Prompt**:
> Design an executive admin dashboard (inherits all `/operator` capabilities) with 3 additional sections:
> 1. **Overview & Reports**: KPI cards (`Total Bookings`, `Confirmed Revenue (BDT)`, `Active Schedules`, `Registered Users`) + date-range filter and recent bookings table.
> 2. **User & Role Management**: Searchable users table with role badge (`passenger`, `operator`, `admin`) and an inline role-change selector with confirmation dialog.
> 3. **Audit Logs**: Chronological, filterable log table showing `Timestamp`, `Actor (Role)`, `Action`, `Entity`, and `Summary`.
