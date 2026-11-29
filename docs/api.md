# KisanDirect API Reference

Base URL (dev): `http://localhost:4000/api`

All authenticated endpoints require header: `Authorization: Bearer <token>`

## Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /auth/login | — | Login, returns `{ token, user }` |
| POST | /auth/register | — | Register FARMER or BUYER |
| GET | /auth/me | ✅ | Current user profile |

## Farmers
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /farmers/profile | Farmer | Get farmer profile |
| PUT | /farmers/profile | Farmer | Update location |
| GET | /farmers/listings | Farmer | List own produce listings |
| POST | /farmers/listings | Farmer | Create a new listing (validated) |
| GET | /farmers/dashboard | Farmer | Calculated dashboard stats |

## Marketplace / Products
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /products | — | Search/filter/sort/paginate listings |
| GET | /products/search?q= | — | Quick text search by crop |
| GET | /products/:id | — | Listing details (enriched with market average, savings) |
| GET | /marketplace/aggregate/:crop | — | Collective bulk-order demand vs supply match + logistics savings |

## Orders
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /orders | Buyer | Create order, calculates subtotal/logistics/platform fee/total |
| GET | /orders | ✅ | List orders (role-scoped) |
| GET | /orders/:id | ✅ | Order details with payment status |
| PATCH | /orders/:id/status | Farmer/Admin | Update order status (auto-releases escrow on COMPLETED) |

## Payments (Prototype Escrow Simulation)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /payments | ✅ | Create/get HELD payment for an order |
| GET | /payments/:id | ✅ | Get payment status |
| POST | /payments/:id/release | ✅ | Release escrow, marks order COMPLETED |

## AI (Prototype Prediction — clearly labeled, not production ML)
| Method | Path | Description |
|---|---|---|
| GET | /ai/demand/:crop?region= | Current vs predicted demand, trend, confidence |
| GET | /ai/price/:crop?region= | Current vs predicted price, recommended range |
| GET | /ai/recommendations?region= | Natural-language AI recommendations |

## Logistics
| Method | Path | Description |
|---|---|---|
| POST | /logistics/optimize | Greedy nearest-neighbor route optimization; returns original vs optimized km, cost saved |
| GET | /logistics/routes | List computed routes |
| GET | /logistics/:id | Get a specific route |

## Admin
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /admin/metrics | Admin | Platform-wide metrics (all calculated from records) |
| GET | /admin/analytics | Admin | Transactions over time, crop demand, regional activity |
| GET | /admin/supply-demand | Admin | Regional supply/demand levels + recommendations |

## Notifications
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /notifications | ✅ | List notifications + unread count |
| PATCH | /notifications/:id/read | ✅ | Mark as read |

## Demo
| Method | Path | Description |
|---|---|---|
| POST | /demo/reset | Restores all seeded demo data |

## Health
| Method | Path | Description |
|---|---|---|
| GET | /health | Service liveness check |
