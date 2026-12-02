# Product Discovery — Railway Ticket Booking System

> Who will use this software, why they need it, and how they will use it in real life.

---

## 1. What Is This Software?
An independent, modern **Railway Ticket Booking & Management Platform** inspired by Bangladesh Railway. It replaces manual counter queues and error-prone spreadsheets with an online system where passengers can search date-specific trains, pick seats on a live coach map, pay securely via **SSLCommerz**, and receive an instant digital ticket (`bookingReference`).

---

## 2. Who Will Use It & Why?

### 1. Passengers (Travelers)
- **Who**: Everyday commuters, students, families, and inter-city travelers.
- **Why they use it**:
  - To check train availability between any two stations (including intermediate stops) on a specific date without going to the station.
  - To pick their preferred seats visually (up to 100 seats per train) and hold them safely for **3 minutes** while paying.
  - To pay online via **SSLCommerz** (bKash, Nagad, cards, etc.) and immediately get a digital ticket with a unique `bookingReference` in their dashboard and email.

### 2. Railway Operators (`operator`)
- **Who**: Station masters, booking clerks, and railway operations staff.
- **Why they use it**:
  - To set up and manage **stations**, **trains** (≤ 100 seats), **coaches & seats**, and **routes** with intermediate stop fares.
  - To publish **date-specific train schedules** (`journeyDate`) and update schedule status (`SCHEDULED`, `DEPARTED`, `CANCELLED`).
  - To view **passenger manifests** for any scheduled trip so they know which seats are occupied on each route segment.

### 3. System Administrators (`admin`)
- **Who**: Platform owners and technical/operations managers.
- **Why they use it**:
  - To do everything an `operator` can do, plus govern the platform.
  - To manage **user accounts and roles** (`passenger`, `operator`, `admin`).
  - To monitor **revenue, booking reports, and audit logs** to ensure accountability and prevent misuse.

---

## 3. How the Software Is Used (End-to-End Journey)

1. **Setup (Operator / Admin)**:
   - Add stations (e.g., Dhaka, Tangail, Ishwardi, Rajshahi) → Create a train (e.g., Subarna Express, 80 seats across `KA` and `KHA`) → Define route stops & cumulative fares → Publish a schedule for `2026-12-15`.
2. **Search & Seat Selection (Passenger)**:
   - Search `Dhaka → Rajshahi` on `2026-12-15` → Pick an available seat on the `2 + 2` coach map.
   - *(Smart Segment Reuse)*: If Seat `KA-1` is already booked from `Dhaka → Tangail`, another passenger can still book `KA-1` from `Tangail → Rajshahi` on the same train!
3. **3-Minute Lock & SSLCommerz Payment (Passenger)**:
   - Click "Proceed to Pay" → Backend locks the seat for **3 minutes (180s)** → Passenger pays on SSLCommerz.
   - If payment succeeds, SSLCommerz IPN + server validation confirms the booking and generates `bookingReference`.
   - If payment fails, is cancelled, or times out after 3 minutes, the seat unlocks immediately for other travelers.
4. **Confirmation & Oversight**:
   - Passenger views/prints their digital ticket in `/dashboard`.
   - Operator views the trip manifest; Admin reviews revenue reports and audit logs.
