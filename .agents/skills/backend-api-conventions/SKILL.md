---
name: backend-api-conventions
description: Express.js, TypeScript, Mongoose, Zod validation, RBAC middleware, and Vercel serverless conventions for this project's backend API.
---

# Backend API Conventions

Use these rules whenever creating or modifying backend endpoints, services, or Mongoose models:

1. **Layered Structure**:
   - `routes/` -> wire HTTP paths, auth/RBAC middleware, and Zod validation middleware.
   - `controllers/` -> parse validated request data, call services, return standard JSON envelope.
   - `services/` -> all business logic, fare calculation, MongoDB transactions, and audit logging.
   - `models/` -> Mongoose schemas, types, and indexes.
2. **Standard Response Envelope**:
   - Success: `{ success: true, message: string, data: T }`
   - Error: `{ success: false, error: { code: string, message: string, details?: unknown[] } }`
3. **Authentication & RBAC**:
   - Verify Better Auth JWT in `authenticate` middleware (`Authorization: Bearer <token>`).
   - Enforce roles via `requireRole([...])` using the verified user's role from token/DB — never `req.body.role`.
4. **Vercel Serverless Compatibility**:
   - Cache the Mongoose connection (`global.mongooseCache`) across warm serverless invocations.
   - Never store locks, sessions, or rate-limit state in Node.js process memory.
   - Export the Express `app` cleanly for Vercel serverless entry (`api/index.ts`) while also supporting local `server.ts`.
5. **Audit Trail**:
   - Write to `audit_logs` on all `admin` and `operator` mutations (stations, trains, routes, schedules, user roles).
