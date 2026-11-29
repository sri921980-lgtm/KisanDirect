import { Router } from "express";
import { db } from "../data/store";

const router = Router();

// Collective / bulk order aggregation engine (spec section 15).
// Aggregates pending bulk order demand for a crop and matches it against available farmer supply.
router.get("/aggregate/:crop", (req, res) => {
  const crop = req.params.crop;

  const bulkOrders = db.orders.filter(o =>
    o.isBulk && o.status !== "CANCELLED" &&
    o.items.some(i => db.listings.find(l => l.id === i.listingId)?.crop.toLowerCase() === crop.toLowerCase())
  );
  const demandKg = bulkOrders.reduce((sum, o) =>
    sum + o.items.filter(i => db.listings.find(l => l.id === i.listingId)?.crop.toLowerCase() === crop.toLowerCase())
      .reduce((a, i) => a + i.quantityKg, 0), 0);

  const supplyListings = db.listings.filter(l => l.crop.toLowerCase() === crop.toLowerCase() && l.status === "ACTIVE");
  const supplyKg = supplyListings.reduce((s, l) => s + l.quantityKg, 0);

  const matchedKg = Math.min(demandKg, supplyKg);
  const matchPct = demandKg > 0 ? Math.round((matchedKg / demandKg) * 100) : 100;

  // Logistics savings: many small individual deliveries vs one consolidated aggregated delivery
  const numBuyers = new Set(bulkOrders.map(o => o.buyerId)).size || 1;
  const perTripCost = 900; // ₹ prototype constant per individual small delivery
  const withoutAggregation = numBuyers * perTripCost + Math.round(demandKg * 0.5);
  const withAggregation = Math.round(perTripCost * 1.8 + demandKg * 0.3);
  const savings = Math.max(0, withoutAggregation - withAggregation);

  res.json({
    crop, demandKg, supplyKg, matchedKg, matchPct,
    buyersInPool: numBuyers,
    farmersMatched: supplyListings.length,
    logisticsSavings: { withoutAggregation, withAggregation, savings },
  });
});

export default router;
