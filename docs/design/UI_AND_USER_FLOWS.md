# UI Screen Specifications & User Flows

This document defines the frontend pages (Next.js App Router), UI components (`shadcn/ui` + Tailwind CSS), and step-by-step user flows for the **Railway Ticket Booking System**.

---

## 1. Site Map & Route Structure (Next.js App Router)

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Home page with Train Search widget (From, To, Journey Date) |
| `/search` | Public | Train search results for the selected route segment & date |
| `/schedules/[id]/seats` | Public / Passenger | Interactive Coach & Seat Map (up to 100 seats) with segment availability |
| `/bookings/checkout` | `passenger` | Passenger details form + **3-minute seat lock countdown timer** + Pay with SSLCommerz |
| `/bookings/[id]/status` | `passenger` | Payment result page (Success / Failed / Cancelled / Expired) + Digital Ticket view |
| `/dashboard` | `passenger` | Passenger's booking history & digital tickets (`bookingReference`) |
| `/login` & `/register` | Public (Guest) | Better Auth login & registration pages |
| `/operator` | `operator`, `admin` | Operator workspace: manage stations, trains, coaches/seats, routes, schedules & manifests |
| `/admin` | `admin` | Admin workspace: all operator features + User/Role management, Reports & Audit Logs |

---

## 2. Core User Flows

### Flow A: Passenger Search → Seat Selection → 3-Minute Lock → SSLCommerz Payment
```mermaid
flowchart TD
    A["Home Page (/) — Select From, To, Date"] --> B["Search Results (/search)"]
    B --> C["Select Train Schedule"]
    C --> D["Seat Map (/schedules/[id]/seats) — Pick Available Seats"]
    D --> E{"Logged in?"}
    E -- No --> F["Redirect to /login (preserve selection)"] --> G
    E -- Yes --> G["Checkout (/bookings/checkout) — Enter Passenger Info"]
    G --> H["Click 'Proceed to Pay' -> Backend locks seats (3 min TTL)"]
    H --> I["Redirect to SSLCommerz Payment Page"]
    I --> J{"Payment Outcome"}
    J -- Success (IPN Validated) --> K["/bookings/[id]/status -> CONFIRMED + Digital Ticket + Email"]
    J -- Fail / Cancel / 3m Timeout --> L["/bookings/[id]/status -> FAILED/EXPIRED + Seats Unlocked"]
```

### Flow B: Operator Daily Operations Flow
1. Log in as `operator` → redirected to `/operator`.
2. **Stations & Trains**: Create stations, create trains (`maxSeats <= 100`), add coaches (`KA`, `KHA`), and auto-generate seats.
3. **Routes**: Define ordered stops (`stopOrder: 0, 1, 2...`) with `fareFromStart`.
4. **Schedules**: Create a date-specific schedule (`trainId`, `routeId`, `journeyDate`, `departureAt`).
5. **Manifests**: Select a schedule to view confirmed passengers and occupied seat segments.

### Flow C: Admin Governance Flow
1. Log in as `admin` → access `/admin` (plus `/operator` tools).
2. **Users & Roles**: Search users and promote/demote roles (`passenger` ↔ `operator` ↔ `admin`).
3. **Reports**: View total bookings, confirmed revenue, and schedule occupancy by date range.
4. **Audit Logs**: Inspect who created/updated schedules, stations, or user roles and when.

---

## 3. Key Screen Specifications

### 3.1 Home & Search (`/`, `/search`)
- **Search Form** (React Hook Form + Zod):
  - `fromStation`: Searchable dropdown populated from `GET /api/v1/stations`.
  - `toStation`: Searchable dropdown (validated so `toStation !== fromStation`).
  - `journeyDate`: Date picker (today or future dates).
- **Results List**:
  - Cards showing Train Name & Number, Departure/Arrival time at selected stops, Duration, **Segment Fare** (`toStop.fareFromStart - fromStop.fareFromStart`), and **Available Seats count**.
  - "Select Seats" button navigates to `/schedules/[id]/seats?fromOrder=X&toOrder=Y`.

### 3.2 Interactive Seat Map (`/schedules/[id]/seats`)
- **Coach Tabs**: Switch between coaches (e.g., `KA`, `KHA`), totaling up to 100 seats.
- **Seat Legend**:
  - 🟢 **Available**: Clickable to select/deselect.
  - 🟡 **Locked**: Currently held by another passenger (3-min lock).
  - 🔴 **Booked**: Confirmed for an overlapping segment on this date.
- **Sticky Summary Bar**: Displays selected seat numbers, total fare (`segmentFare × selectedCount`), and "Continue to Checkout" button (no per-person seat limit).

### 3.3 Checkout & 3-Minute Timer (`/bookings/checkout`)
- **Passenger Details Form** (React Hook Form + Zod):
  - Name (and optional age) for each selected seat.
- **3-Minute Lock Countdown**:
  - Starts as soon as `POST /api/v1/bookings/lock-and-init` succeeds.
  - Shows a visible `MM:SS` countdown (`03:00` → `00:00`) before redirecting to SSLCommerz, warning that unpaid seats unlock automatically after 3 minutes.

### 3.4 Digital Ticket & Booking Status (`/bookings/[id]/status` & `/dashboard`)
- **Confirmed Ticket Card**:
  - `bookingReference` (e.g., `BR-20261215-8F3A1C`) prominently displayed.
  - Train name/number, journey date, From → To stations, departure time, passenger names, and seat numbers.
  - Total paid amount & `CONFIRMED` badge.
  - Print / Download PDF button (browser print-friendly layout).
- **Failed / Expired State**:
  - Clear message explaining that payment was not completed and the seats were unlocked, with a "Search Trains Again" button.
