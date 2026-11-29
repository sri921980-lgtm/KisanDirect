import { Router } from "express";
import { v4 as uuid } from "uuid";
import { db, findBuyerProfileByUserId, Order } from "../data/store";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";

const router = Router();

const NEXT_STATUS: Record<string, string> = {
  PENDING: "ACCEPTED", ACCEPTED: "PACKED", PACKED: "PICKED_UP",
  PICKED_UP: "IN_TRANSIT", IN_TRANSIT: "DELIVERED", DELIVERED: "COMPLETED",
};

router.post("/", requireAuth, requireRole("BUYER"), (req: AuthRequest, res) => {
  const buyer = findBuyerProfileByUserId(req.user!.id);
  if (!buyer) return res.status(404).json({ error: "Buyer profile not found" });

  const { items, isBulk } = req.body || {};
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ error: "Order must include at least one item" });
  }

  let subtotal = 0;
  for (const item of items) {
    const listing = db.listings.find(l => l.id === item.listingId);
    if (!listing) return res.status(404).json({ error: `Listing ${item.listingId} not found` });
    if (!item.quantityKg || item.quantityKg <= 0) return res.status(400).json({ error: "Quantity must be positive" });
    if (item.quantityKg > listing.quantityKg) return res.status(400).json({ error: `Only ${listing.quantityKg}kg available for ${listing.crop}` });
    subtotal += item.quantityKg * listing.expectedPriceKg;
  }

  const logisticsFee = Math.round(subtotal * 0.06);
  const platformFee = Math.round(subtotal * 0.02);
  const total = subtotal + logisticsFee + platformFee;

  const order: Order = {
    id: uuid(), buyerId: buyer.id,
    items: items.map((i: any) => {
      const listing = db.listings.find(l => l.id === i.listingId)!;
      listing.quantityKg -= i.quantityKg;
      if (listing.quantityKg <= 0) listing.status = "SOLD_OUT";
      return { listingId: i.listingId, quantityKg: i.quantityKg, priceKg: listing.expectedPriceKg };
    }),
    subtotal, logisticsFee, platformFee, total, status: "PENDING",
    isBulk: !!isBulk, createdAt: new Date().toISOString(),
  };
  db.orders.push(order);

  // create escrow-held payment automatically
  db.payments.push({ id: uuid(), orderId: order.id, amount: total, status: "HELD", createdAt: order.createdAt });

  // notify farmers
  order.items.forEach(item => {
    const listing = db.listings.find(l => l.id === item.listingId);
    const farmer = listing && db.farmerProfiles.find(f => f.id === listing.farmerId);
    if (farmer) db.notifications.push({ id: uuid(), userId: farmer.userId, message: `New order received for ${listing!.crop}.`, read: false, createdAt: new Date().toISOString() });
  });

  res.status(201).json(order);
});

router.get("/", requireAuth, (req: AuthRequest, res) => {
  if (req.user!.role === "BUYER") {
    const buyer = findBuyerProfileByUserId(req.user!.id);
    return res.json(db.orders.filter(o => o.buyerId === buyer?.id));
  }
  if (req.user!.role === "FARMER") {
    const farmer = db.farmerProfiles.find(f => f.userId === req.user!.id);
    const myListingIds = new Set(db.listings.filter(l => l.farmerId === farmer?.id).map(l => l.id));
    return res.json(db.orders.filter(o => o.items.some(i => myListingIds.has(i.listingId))));
  }
  res.json(db.orders); // admin sees all
});

router.get("/:id", requireAuth, (req: AuthRequest, res) => {
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  const payment = db.payments.find(p => p.orderId === order.id);
  res.json({ ...order, payment });
});

router.patch("/:id/status", requireAuth, requireRole("FARMER", "ADMIN"), (req: AuthRequest, res) => {
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  const { status } = req.body || {};
  const valid = ["PENDING", "ACCEPTED", "PACKED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "COMPLETED", "CANCELLED"];
  if (!valid.includes(status)) return res.status(400).json({ error: "Invalid status" });
  order.status = status;

  const buyer = db.buyerProfiles.find(b => b.id === order.buyerId);
  if (buyer) {
    db.notifications.push({ id: uuid(), userId: buyer.userId, message: `Your order is now ${status.replace("_", " ").toLowerCase()}.`, read: false, createdAt: new Date().toISOString() });
  }

  // auto-release escrow when order completes
  if (status === "COMPLETED") {
    const payment = db.payments.find(p => p.orderId === order.id);
    if (payment && payment.status !== "RELEASED") {
      payment.status = "RELEASED";
      payment.releasedAt = new Date().toISOString();
    }
  }

  res.json(order);
});

export default router;
