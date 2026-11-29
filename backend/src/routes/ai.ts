import { Router } from "express";
import { db } from "../data/store";

const router = Router();

// Deterministic prototype prediction algorithms (clearly labeled — not production ML).

function seededVariance(seedStr: string) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) % 1000;
  return h / 1000; // 0..1 deterministic pseudo-random
}

router.get("/demand/:crop", (req, res) => {
  const crop = req.params.crop;
  const region = (req.query.region as string) || "Hyderabad";
  const listings = db.listings.filter(l => l.crop.toLowerCase() === crop.toLowerCase());
  const orders = db.orders.filter(o => o.items.some(i => {
    const l = db.listings.find(x => x.id === i.listingId);
    return l && l.crop.toLowerCase() === crop.toLowerCase();
  }));

  const totalSupplyKg = listings.reduce((s, l) => s + l.quantityKg, 0);
  const totalOrderedKg = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.quantityKg, 0), 0);

  const currentTonsPerDay = +((totalOrderedKg / 1000) / 7 + 1.5).toFixed(1); // rough weekly rate + baseline
  const v = seededVariance(crop + region);
  const growthFactor = 1 + (0.15 + v * 0.35); // 15%-50% growth for the prototype
  const predictedTonsPerDay = +(currentTonsPerDay * growthFactor).toFixed(1);
  const trend = predictedTonsPerDay > currentTonsPerDay * 1.05 ? "INCREASING"
    : predictedTonsPerDay < currentTonsPerDay * 0.95 ? "DECREASING" : "STABLE";
  const confidence = Math.round(70 + v * 25);

  res.json({
    label: "AI Prototype Prediction",
    crop, region,
    currentTonsPerDay, predictedTonsPerDay, trend, confidencePct: confidence,
    supplyAvailableKg: totalSupplyKg,
  });
});

router.get("/price/:crop", (req, res) => {
  const crop = req.params.crop;
  const region = (req.query.region as string) || "Hyderabad";
  const listings = db.listings.filter(l => l.crop.toLowerCase() === crop.toLowerCase());
  const currentPriceKg = listings.length
    ? +(listings.reduce((s, l) => s + l.expectedPriceKg, 0) / listings.length).toFixed(2)
    : 20;

  const v = seededVariance(crop + region + "price");
  const predictedPriceKg = +(currentPriceKg * (1 + 0.1 + v * 0.15)).toFixed(2);
  const recommendedMinKg = +(predictedPriceKg * 0.96).toFixed(2);
  const recommendedMaxKg = +(predictedPriceKg * 1.04).toFixed(2);

  res.json({
    label: "AI Prototype Prediction",
    crop, region, currentPriceKg, predictedPriceKg, recommendedMinKg, recommendedMaxKg,
  });
});

router.get("/recommendations", (req, res) => {
  const region = (req.query.region as string) || "Hyderabad";
  const crops = Array.from(new Set(db.listings.map(l => l.crop))).slice(0, 4);
  const recs = crops.map(crop => {
    const v = seededVariance(crop + region);
    const trendWord = v > 0.5 ? "increase" : "stay stable";
    return `${crop} demand is expected to ${trendWord} in ${region}. Consider listing ${300 + Math.round(v * 400)}–${500 + Math.round(v * 400)} kg.`;
  });
  res.json({ label: "AI Prototype Prediction", recommendations: recs });
});

export default router;
