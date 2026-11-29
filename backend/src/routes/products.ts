import { Router } from "express";
import { db } from "../data/store";

const router = Router();

function marketAverage(crop: string) {
  const prices = db.listings.filter(l => l.crop === crop).map(l => l.expectedPriceKg);
  if (!prices.length) return 0;
  return +(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2);
}

function enrich(listing: any) {
  const farmer = db.farmerProfiles.find(f => f.id === listing.farmerId);
  const user = farmer ? db.users.find(u => u.id === farmer.userId) : undefined;
  const avg = marketAverage(listing.crop);
  const savings = avg ? +((avg - listing.expectedPriceKg) * listing.quantityKg).toFixed(0) : 0;
  return {
    ...listing,
    farmerName: user?.name || "Unknown Farmer",
    farmerRating: farmer?.rating || 4.5,
    marketAverage: avg,
    savings,
    estimatedDeliveryDays: 2,
  };
}

router.get("/", (req, res) => {
  const { crop, location, minPrice, maxPrice, quality, sortBy, page = "1", pageSize = "12" } = req.query as Record<string, string>;
  let results = db.listings.filter(l => l.status === "ACTIVE");

  if (crop) results = results.filter(l => l.crop.toLowerCase() === crop.toLowerCase());
  if (location) results = results.filter(l => l.location.toLowerCase() === location.toLowerCase());
  if (quality) results = results.filter(l => l.quality === quality);
  if (minPrice) results = results.filter(l => l.expectedPriceKg >= Number(minPrice));
  if (maxPrice) results = results.filter(l => l.expectedPriceKg <= Number(maxPrice));

  if (sortBy === "price_asc") results = [...results].sort((a, b) => a.expectedPriceKg - b.expectedPriceKg);
  if (sortBy === "price_desc") results = [...results].sort((a, b) => b.expectedPriceKg - a.expectedPriceKg);
  if (sortBy === "quantity_desc") results = [...results].sort((a, b) => b.quantityKg - a.quantityKg);
  if (sortBy === "newest") results = [...results].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  const p = Math.max(1, Number(page));
  const size = Math.max(1, Number(pageSize));
  const start = (p - 1) * size;
  const paged = results.slice(start, start + size);

  res.json({ total: results.length, page: p, pageSize: size, items: paged.map(enrich) });
});

router.get("/search", (req, res) => {
  const { q } = req.query as Record<string, string>;
  if (!q) return res.json({ items: [] });
  const results = db.listings.filter(l => l.status === "ACTIVE" && l.crop.toLowerCase().includes(q.toLowerCase()));
  res.json({ items: results.map(enrich) });
});

router.get("/:id", (req, res) => {
  const listing = db.listings.find(l => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found" });
  res.json(enrich(listing));
});

export default router;
