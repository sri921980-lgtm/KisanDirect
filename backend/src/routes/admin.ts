import { Router } from "express";
import { db } from "../data/store";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

router.get("/metrics", requireAuth, requireRole("ADMIN"), (req, res) => {
  const registeredFarmers = db.farmerProfiles.length;
  const activeBuyers = db.buyerProfiles.length;
  const completedOrders = db.orders.filter(o => o.status === "COMPLETED");
  const totalTransactions = db.orders.length;
  const totalProduceVolumeKg = db.orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.quantityKg, 0), 0);
  const farmerEarnings = completedOrders.reduce((s, o) => s + o.subtotal, 0);
  // Consumer savings estimated vs a traditional-channel markup assumption (spec section 21: ~+25% markup removed)
  const consumerSavings = Math.round(farmerEarnings * 0.22);
  const logisticsSavings = Math.round(db.orders.filter(o => o.isBulk).length * 550);
  const foodWasteReductionPct = 6; // prototype estimate, matches spec section 28

  res.json({
    registeredFarmers, activeBuyers, totalTransactions,
    totalProduceVolumeKg: Math.round(totalProduceVolumeKg),
    farmerEarnings: Math.round(farmerEarnings),
    consumerSavings, logisticsSavings, foodWasteReductionPct,
  });
});

router.get("/analytics", requireAuth, requireRole("ADMIN"), (req, res) => {
  // Transactions over time (last 14 days, from real order timestamps)
  const days: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const count = db.orders.filter(o => o.createdAt.slice(0, 10) === dateStr).length;
    days.push({ date: dateStr, count });
  }

  const cropDemand: Record<string, number> = {};
  db.orders.forEach(o => o.items.forEach(i => {
    const l = db.listings.find(x => x.id === i.listingId);
    if (l) cropDemand[l.crop] = (cropDemand[l.crop] || 0) + i.quantityKg;
  }));

  const regionalActivity: Record<string, number> = {};
  db.listings.forEach(l => { regionalActivity[l.location] = (regionalActivity[l.location] || 0) + 1; });

  const farmerRegistrationsByLocation = db.farmerProfiles.reduce((acc: Record<string, number>, f) => {
    acc[f.location] = (acc[f.location] || 0) + 1;
    return acc;
  }, {});

  res.json({
    transactionsOverTime: days,
    cropDemand,
    regionalActivity,
    farmerRegistrationsByLocation,
  });
});

router.get("/supply-demand", requireAuth, requireRole("ADMIN"), (req, res) => {
  const regions = Array.from(new Set(db.listings.map(l => l.location)));
  const level = (kg: number) => kg > 2000 ? "HIGH" : kg > 800 ? "MEDIUM" : "LOW";

  const rows = regions.map(region => {
    const listingsHere = db.listings.filter(l => l.location === region);
    const cropsHere = Array.from(new Set(listingsHere.map(l => l.crop)));
    const topCrop = cropsHere[0] || "—";
    const supplyKg = listingsHere.filter(l => l.crop === topCrop).reduce((s, l) => s + l.quantityKg, 0);
    const demandKg = db.orders.reduce((s, o) => s + o.items.filter(i => {
      const l = db.listings.find(x => x.id === i.listingId);
      return l && l.crop === topCrop;
    }).reduce((a, i) => a + i.quantityKg, 0), 0);

    return { region, crop: topCrop, supply: level(supplyKg), demand: level(demandKg) };
  });

  const recommendations = rows
    .filter(r => r.demand === "HIGH" && r.supply !== "HIGH")
    .map(r => `${r.region} ${r.crop} demand exceeds current available supply. Nearby farmers can fulfill projected demand.`);

  res.json({ rows, recommendations });
});

export default router;
