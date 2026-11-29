# KisanDirect — Judge Demo Script (5–7 minutes)

Before you start: run `POST /api/demo/reset` (or click **Reset Demo** on the Admin Dashboard) so all numbers are fresh and reproducible.

| Step | Action | What to say |
|---|---|---|
| 1 | Login as **Farmer Demo** (farmer@demo.com) | "Ramesh is a farmer in Medak with tomatoes ready to harvest." |
| 2 | Add Produce → Tomato, 1000kg, harvest in 2 days | "He lists his produce directly — no middleman involved." |
| 3 | Point out the AI price recommendation panel | "Our AI prototype recommends a fair selling price based on current market data." |
| 4 | Logout, login as **Buyer Demo** (buyer@demo.com) | "Now meet a bulk buyer in Hyderabad." |
| 5 | Marketplace → search "Tomato" | "The buyer searches the direct marketplace." |
| 6 | Open the listing → ADD TO BULK ORDER, e.g. 700kg | "Instead of buying alone, they join a collective bulk order." |
| 7 | Show `/api/marketplace/aggregate/Tomato` result (or a small aggregation widget) | "The system aggregates several buyers' demand together." |
| 8 | Explain supply matching | "It then matches this pooled demand against nearby farmer supply." |
| 9 | Call `POST /logistics/optimize` | "Routes are optimized — see original vs. optimized distance and cost saved." |
| 10 | Buyer Dashboard → order timeline | "The buyer tracks delivery status in real time." |
| 11 | Login as Farmer/Admin → advance order status to DELIVERED then COMPLETED | "As the order is marked complete, escrow is automatically released." |
| 12 | Point out payment status changes to RELEASED | "Funds move from HELD to RELEASED — a simulated escrow, safe for both sides." |
| 13 | Back to Farmer Dashboard | "Notice the farmer's income improvement metric update." |
| 14 | Login as **Admin Demo** → show metrics, charts, supply-demand table | "Government/admin can monitor farmer earnings, consumer savings, and logistics savings across the whole platform." |

**Reset Demo** at the end (or before your next run) to restore this exact script's starting state.
