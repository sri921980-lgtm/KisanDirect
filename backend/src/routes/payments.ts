import { Router } from "express";
import { v4 as uuid } from "uuid";
import { db } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

// Prototype Escrow Simulation — no real payment gateway involved
router.post("/", requireAuth, (req: AuthRequest, res) => {
  const { orderId } = req.body || {};
  const order = db.orders.find(o => o.id === orderId);
  if (!order) return res.status(404).json({ error: "Order not found" });
  let payment = db.payments.find(p => p.orderId === orderId);
  if (!payment) {
    payment = { id: uuid(), orderId, amount: order.total, status: "HELD", createdAt: new Date().toISOString() };
    db.payments.push(payment);
  }
  res.status(201).json({ ...payment, label: "Prototype Escrow Simulation" });
});

router.get("/:id", requireAuth, (req, res) => {
  const payment = db.payments.find(p => p.id === req.params.id);
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  res.json({ ...payment, label: "Prototype Escrow Simulation" });
});

router.post("/:id/release", requireAuth, (req: AuthRequest, res) => {
  const payment = db.payments.find(p => p.id === req.params.id);
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  payment.status = "RELEASED";
  payment.releasedAt = new Date().toISOString();

  const order = db.orders.find(o => o.id === payment.orderId);
  if (order) order.status = "COMPLETED";

  res.json({ ...payment, label: "Prototype Escrow Simulation" });
});

export default router;
