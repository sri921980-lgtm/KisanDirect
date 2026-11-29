# KisanDirect
### From Farm to Buyer. Fair Prices. Smarter Supply Chains.

A full-stack prototype built for **SIH26033**: *Multiple intermediaries reduce farmers' earnings and increase consumer prices* (Domain: Agriculture, FoodTech & Rural Development).

KisanDirect connects farmers/FPOs directly with buyers, with AI-assisted demand and price prediction, collective order aggregation, smart logistics optimization, transparent pricing, and a simulated escrow payment flow.

---

## ⚠️ Important note on how this was built

This project was generated in a sandboxed environment **without internet access**, so `npm install` could not be run here to verify the build. The code has been written carefully and is complete and internally consistent, but **you should run it once on your own machine before a live demo** to catch any environment-specific issues. Everything needed to do that is below.

To keep the prototype **runnable with zero external dependencies** (no Postgres server required), the backend uses an in-memory, seeded data store instead of a live database connection. A full `prisma/schema.prisma` is included and ready to use if you want to switch to real PostgreSQL persistence for production.

---

## 1. Problem Statement

Farmers have limited access to buyers, poor visibility into market demand, and often don't know a fair price. Multiple intermediaries reduce farmer margins while consumers/bulk buyers pay more. KisanDirect addresses this with a direct marketplace, AI-assisted forecasting, order aggregation, optimized logistics, transparent pricing, and simulated escrow.

## 2. Architecture

```
        React Frontend
              ↓
         REST API (Express)
              ↓
         Service Layer
   ┌──────────┼───────────┐
   ↓          ↓           ↓
In-memory   AI Engine   Logistics Engine
 Store      (Prediction)  (Route Optimization)
(Prisma/Postgres schema included for production)
```

Modules: Authentication · Farmers · Marketplace/Products · Orders · Payments/Escrow · AI Predictions · Logistics · Aggregation · Notifications · Admin Analytics · Demo.

## 3. Technology Stack

| Layer | Tech |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| UI | lucide-react icons, Recharts |
| Backend | Node.js, Express, TypeScript |
| Data | In-memory seeded store (prototype) / PostgreSQL + Prisma (production-ready schema included) |
| Auth | JWT + bcrypt password hashing |
| AI | Deterministic prototype prediction algorithms (clearly labeled, not production ML) |
| Logistics | Greedy nearest-neighbor route optimization |

## 4. Project Structure

```
kisandirect/
  backend/
    src/
      routes/        auth, farmers, products, orders, payments, ai, logistics, marketplace, admin, demo, notifications
      middleware/     auth.ts (JWT verification + role guard)
      data/           store.ts (in-memory DB + seed data)
      utils/          jwt.ts
      index.ts         Express app entry point
    prisma/schema.prisma   production PostgreSQL schema
    package.json
    .env.example
  frontend/
    src/
      pages/           Landing, Login, FarmerDashboard, AddProduce, Marketplace, ProductDetails, BuyerDashboard, AdminDashboard
      components/      Navbar
      context/         AuthContext
      lib/             api.ts (axios client)
    package.json
    vite.config.ts / tailwind.config.js
  docs/
    architecture.md
    api.md
    demo.md
```

## 5. Installation & Running

**Backend**
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
The API starts on `http://localhost:4000` and seeds demo data automatically — no database setup required for the prototype.

**Frontend** (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` calls to the backend on port 4000.

### Switching to real PostgreSQL (optional, for production)
```bash
cd backend
# set DATABASE_URL in .env
npx prisma generate
npx prisma db push
# then wire src/data/store.ts's repository functions to Prisma Client
```

## 6. Demo Credentials

| Role | Email | Password |
|---|---|---|
| Farmer | farmer@demo.com | demo1234 |
| Buyer | buyer@demo.com | demo1234 |
| Admin | admin@demo.com | demo1234 |

No registration is required to demo — use the one-click demo buttons on the Login page.

## 7. Demo Flow

See `docs/demo.md` for the full 14-step guided judge demonstration script (login → add produce → AI price → buyer bulk order → aggregation → logistics optimization → delivery tracking → escrow release → admin dashboard).

Reset seeded data at any time via the **Reset Demo** button on the Admin Dashboard, or `POST /api/demo/reset`.

## 8. API Reference

See `docs/api.md` for the full endpoint list.

## 9. Implemented Features

- JWT auth with role-based access (Farmer / Buyer / Admin) + one-click demo logins
- Farmer: dashboard (calculated, not hardcoded), add-produce form with validation, listings
- Marketplace: search, filter (crop/location/price/quality), sort, pagination
- Product details with real-time price breakdown and order creation
- Orders: full status lifecycle (PENDING → ... → COMPLETED), buyer/farmer views
- Collective bulk order aggregation engine with logistics-savings calculation
- AI prototype demand forecasting and price recommendation endpoints (clearly labeled as prototype)
- Logistics route optimization (greedy nearest-neighbor) with original-vs-optimized comparison
- Prototype escrow simulation with PENDING/HELD/RELEASED/REFUNDED states
- Notifications with unread count
- Admin dashboard: metrics, charts (transactions over time, crop demand), regional supply-demand table with recommendations
- Demo reset endpoint
- Input validation and user-friendly error handling throughout

## 10. Known Limitations

- Data persistence is in-memory by default and resets when the backend restarts (by design, for demo reliability) — a full Prisma/PostgreSQL schema is included for switching to real persistence.
- Maps use a simulated route (Leaflet/OpenStreetMap wiring can be added; the app remains fully functional without it, per the spec's offline-reliability requirement).
- AI predictions are deterministic prototype algorithms, not trained ML models — clearly labeled as such everywhere they appear.
- Payments are a simulated escrow flow; no real payment gateway is integrated.
- This build has not been executed/tested in a live Node environment (no internet access in the authoring sandbox) — test locally before your judge demo.

## 11. Future Scope

- Real ML models for demand/price forecasting trained on historical mandi price data
- Live GPS-based logistics tracking and a production routing engine (e.g. OR-Tools)
- Real payment gateway integration (UPI/Razorpay) behind the existing escrow state machine
- SMS/WhatsApp notifications for low-connectivity farmers
- Multi-language UI (Telugu, Hindi, and other regional languages)
