import { Router } from "express";
import { db } from "../data/store";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", requireAuth, (req: AuthRequest, res) => {
  const list = db.notifications.filter(n => n.userId === req.user!.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  res.json({ unreadCount: list.filter(n => !n.read).length, items: list });
});

router.patch("/:id/read", requireAuth, (req: AuthRequest, res) => {
  const note = db.notifications.find(n => n.id === req.params.id && n.userId === req.user!.id);
  if (!note) return res.status(404).json({ error: "Notification not found" });
  note.read = true;
  res.json(note);
});

export default router;
