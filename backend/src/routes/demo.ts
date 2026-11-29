import { Router } from "express";
import { seed } from "../data/store";

const router = Router();

// POST /api/demo/reset — restores seeded demo data so the app can be demonstrated repeatedly.
router.post("/reset", (req, res) => {
  seed();
  res.json({ message: "Demo data has been reset to its original seeded state." });
});

export default router;
