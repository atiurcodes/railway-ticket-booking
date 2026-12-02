# Dependency Map — Railway Ticket Booking System

Shows which modules must be built before others so we never get blocked.

```mermaid
flowchart TD
    S02["Stage 02: Scaffolding (web/ + api/ + MongoDB)"] --> S03["Stage 03: Auth (Better Auth + Express JWT & RBAC)"]
    S03 --> S04["Stage 04: Master Data (Stations, Trains <=100, Coaches/Seats, Routes, Schedules)"]
    S04 --> S05["Stage 05: Public Search & Segment Seat Map"]
    S03 --> S06["Stage 06: 3-Min Seat Lock & Booking Init"]
    S05 --> S06
    S06 --> S07["Stage 07: SSLCommerz IPN + Order Validation + Digital Ticket"]
    S04 --> S08["Stage 08: Operator Manifests & Admin Reports/Audit"]
    S07 --> S08
    S08 --> S09["Stage 09: Testing, Security Audit & Vercel Deploy"]
```

### Key Technical Dependencies
- **MongoDB Atlas Replica Set** is required for **MongoDB multi-document transactions** (used in Stage 06 & Stage 07).
- **Better Auth JWT Secret / JWKS** in `web/` must match the JWT verifier in `api/` (Stage 03).
- **SSLCommerz Sandbox Credentials** (`STORE_ID`, `STORE_PASSWD`) and a public HTTPS callback URL (e.g., ngrok or Vercel preview) are needed to test IPN callbacks in Stage 07.
