# KisanDirect — Architecture

## Overview

```
        React Frontend (Vite, TS, Tailwind)
                     ↓  REST (axios, JWT bearer)
             Express Backend (TypeScript)
                     ↓
              Route Layer (per-module)
   ┌───────────┬────────────┬─────────────────┐
   ↓           ↓            ↓                 ↓
Auth/Users   AI Engine   Logistics Engine   Admin Analytics
   ↓           ↓            ↓                 ↓
        In-memory seeded Data Store
     (swap for Prisma + PostgreSQL in prod)
```

## Why an in-memory store for the prototype

Section 41 of the spec explicitly requires the app to keep working even if external services are unreliable during a live demo. Rather than depending on a running PostgreSQL instance (which could fail to connect during judging), the backend seeds realistic Indian-agriculture demo data into memory on startup and exposes a `POST /api/demo/reset` endpoint to restore it on demand. A complete `prisma/schema.prisma` is included so the same API surface can be pointed at real PostgreSQL for production.

## Modules

- **Auth** — JWT issuance/verification, bcrypt password hashing, role-based middleware (`requireAuth`, `requireRole`).
- **Farmers** — profile, listings CRUD, calculated dashboard (earnings, active listings, avg price, income improvement — all derived from order/payment records).
- **Marketplace/Products** — search, filter, sort, pagination; enriches listings with market average and computed savings.
- **Orders** — creation with subtotal/logistics/platform-fee calculation, full status lifecycle, role-scoped visibility.
- **Payments** — prototype escrow simulation (PENDING → HELD → RELEASED/REFUNDED), auto-released when an order completes.
- **AI** — deterministic, clearly-labeled "AI Prototype Prediction" endpoints for demand forecasting and price recommendation, derived from actual listing/order data plus a seeded pseudo-random variance function (not a trained model).
- **Logistics** — greedy nearest-neighbor route optimization over haversine distances; reports original vs optimized distance/cost.
- **Marketplace Aggregation** — pools bulk-order demand for a crop and matches it against available farmer supply, computing logistics savings from consolidation.
- **Admin Analytics** — platform-wide metrics, time-series and category charts, regional supply-demand table — all computed from live records, never hardcoded.
- **Notifications** — simple per-user message log with unread count.
- **Demo** — reset endpoint that reseeds all in-memory tables.

## Frontend structure

- `context/AuthContext` — holds JWT + user in localStorage, exposes `login/register/logout`.
- `lib/api.ts` — axios instance that attaches the bearer token and normalizes error messages.
- `pages/` — one file per screen (Landing, Login, FarmerDashboard, AddProduce, Marketplace, ProductDetails, BuyerDashboard, AdminDashboard).
- `components/Navbar` — role-aware navigation with live unread notification count.
- Tailwind utility classes (`.card`, `.btn-primary`, `.btn-secondary`, `.input`) centralize the visual language in `index.css`.

## Security

- Passwords hashed with bcrypt (never stored in plaintext).
- JWT with 7-day expiry, verified on every protected route.
- Role-based authorization guards on farmer/buyer/admin-only endpoints.
- Input validation on listing creation and order creation with descriptive error messages.
- Centralized Express error handler ensures raw server errors are never exposed to clients.
- `.env.example` provided; no secrets committed.
