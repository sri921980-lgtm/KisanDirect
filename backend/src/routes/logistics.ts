import { Router } from "express";
import { v4 as uuid } from "uuid";
import { db } from "../data/store";

const router = Router();

// Simple greedy/nearest-neighbor style route optimization for the prototype.
// NOT an advanced commercial routing engine.
router.post("/optimize", (req, res) => {
  const { stops } = req.body || {}; // [{name, lat, lng}]
  const points = Array.isArray(stops) && stops.length >= 2 ? stops : [
    { name: "Medak (Farmer)", lat: 18.0459, lng: 78.2665 },
    { name: "Collection Center", lat: 17.8, lng: 78.3 },
    { name: "Hyderabad Hub", lat: 17.385, lng: 78.4867 },
    { name: "Buyer", lat: 17.44, lng: 78.44 },
  ];

  function dist(a: any, b: any) {
    const R = 6371;
    const dLat = (b.lat - a.lat) * Math.PI / 180;
    const dLng = (b.lng - a.lng) * Math.PI / 180;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  // Original (in given order)
  let originalKm = 0;
  for (let i = 0; i < points.length - 1; i++) originalKm += dist(points[i], points[i + 1]);

  // Greedy nearest-neighbor optimized order, starting from first point
  const remaining = [...points.slice(1)];
  const route = [points[0]];
  let current = points[0];
  while (remaining.length) {
    let nearestIdx = 0, nearestDist = Infinity;
    remaining.forEach((p, idx) => {
      const d = dist(current, p);
      if (d < nearestDist) { nearestDist = d; nearestIdx = idx; }
    });
    current = remaining.splice(nearestIdx, 1)[0];
    route.push(current);
  }
  let optimizedKm = 0;
  for (let i = 0; i < route.length - 1; i++) optimizedKm += dist(route[i], route[i + 1]);

  originalKm = +originalKm.toFixed(1);
  optimizedKm = +Math.min(optimizedKm, originalKm).toFixed(1);
  const savedKm = +(originalKm - optimizedKm).toFixed(1);
  const costPerKm = 24; // ₹/km prototype constant (fuel + vehicle cost)
  const estimatedCost = Math.round(optimizedKm * costPerKm);
  const estimatedCostSaved = Math.round(savedKm * costPerKm);
  const deliveryMinutes = Math.round(optimizedKm * 1.6 + 20);

  const record = {
    id: uuid(), originalKm, optimizedKm, savedKm, estimatedCost, estimatedCostSaved,
    deliveryMinutes, route: route.map(r => r.name), createdAt: new Date().toISOString(),
  };
  routesStore.push(record);
  res.json(record);
});

const routesStore: any[] = [];

router.get("/routes", (req, res) => res.json(routesStore));

router.get("/:id", (req, res) => {
  const route = routesStore.find(r => r.id === req.params.id);
  if (!route) return res.status(404).json({ error: "Route not found" });
  res.json(route);
});

export default router;
