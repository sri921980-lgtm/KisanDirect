import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import farmerRoutes from "./routes/farmers";
import productRoutes from "./routes/products";
import orderRoutes from "./routes/orders";
import paymentRoutes from "./routes/payments";
import aiRoutes from "./routes/ai";
import logisticsRoutes from "./routes/logistics";
import adminRoutes from "./routes/admin";
import demoRoutes from "./routes/demo";
import notificationRoutes from "./routes/notifications";
import marketplaceRoutes from "./routes/marketplace";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "KisanDirect API" }));

app.use("/api/auth", authRoutes);
app.use("/api/farmers", farmerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/logistics", logisticsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/demo", demoRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/marketplace", marketplaceRoutes);

// Generic error handler — never exposes raw server errors to clients
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.use((req, res) => res.status(404).json({ error: "Route not found" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`KisanDirect API running on http://localhost:${PORT}`);
  console.log(`Demo accounts: farmer@demo.com / buyer@demo.com / admin@demo.com (password: ${process.env.DEMO_PASSWORD || "demo1234"})`);
});
