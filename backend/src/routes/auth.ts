import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { db, findUserByEmail } from "../data/store";
import { signToken } from "../utils/jwt";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  const token = signToken({ id: user.id, role: user.role, email: user.email });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.post("/register", (req, res) => {
  const { email, password, name, role, location } = req.body || {};
  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: "email, password, name and role are required" });
  }
  if (findUserByEmail(email)) return res.status(409).json({ error: "An account with this email already exists" });
  if (!["FARMER", "BUYER"].includes(role)) return res.status(400).json({ error: "role must be FARMER or BUYER" });

  const passwordHash = bcrypt.hashSync(password, 8);
  const user = { id: uuid(), email, passwordHash, role, name };
  db.users.push(user);

  if (role === "FARMER") {
    db.farmerProfiles.push({ id: uuid(), userId: user.id, location: location || "Hyderabad", rating: 4.5 });
  } else {
    db.buyerProfiles.push({ id: uuid(), userId: user.id, location: location || "Hyderabad" });
  }

  const token = signToken({ id: user.id, role: user.role, email: user.email });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.get("/me", requireAuth, (req: AuthRequest, res) => {
  const user = db.users.find(u => u.id === req.user!.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone });
});

export default router;
