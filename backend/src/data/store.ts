import { v4 as uuid } from "uuid";
import bcrypt from "bcryptjs";

// ---------- Types ----------
export type Role = "FARMER" | "BUYER" | "ADMIN";
export type QualityGrade = "A" | "B" | "C";
export type OrderStatus =
  | "PENDING" | "ACCEPTED" | "PACKED" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "HELD" | "RELEASED" | "REFUNDED";

export interface User {
  id: string; email: string; passwordHash: string; role: Role; name: string; phone?: string;
}
export interface FarmerProfile { id: string; userId: string; location: string; rating: number; }
export interface BuyerProfile { id: string; userId: string; businessName?: string; location: string; }
export interface Listing {
  id: string; farmerId: string; crop: string; category: string; quantityKg: number;
  expectedPriceKg: number; harvestDate: string; location: string; quality: QualityGrade;
  imageUrl?: string; status: "ACTIVE" | "SOLD_OUT" | "EXPIRED"; createdAt: string;
}
export interface OrderItem { listingId: string; quantityKg: number; priceKg: number; }
export interface Order {
  id: string; buyerId: string; items: OrderItem[]; subtotal: number; logisticsFee: number;
  platformFee: number; total: number; status: OrderStatus; isBulk: boolean; createdAt: string;
}
export interface Payment { id: string; orderId: string; amount: number; status: PaymentStatus; createdAt: string; releasedAt?: string; }
export interface Notification { id: string; userId: string; message: string; read: boolean; createdAt: string; }

// ---------- In-memory tables ----------
export const db = {
  users: [] as User[],
  farmerProfiles: [] as FarmerProfile[],
  buyerProfiles: [] as BuyerProfile[],
  listings: [] as Listing[],
  orders: [] as Order[],
  payments: [] as Payment[],
  notifications: [] as Notification[],
};

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "demo1234";

const LOCATIONS = ["Medak", "Sangareddy", "Nizamabad", "Warangal", "Hyderabad"];
const CROPS = [
  { name: "Tomato", category: "Vegetable" },
  { name: "Onion", category: "Vegetable" },
  { name: "Potato", category: "Vegetable" },
  { name: "Rice", category: "Grain" },
  { name: "Wheat", category: "Grain" },
  { name: "Chilli", category: "Spice" },
  { name: "Mango", category: "Fruit" },
];

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

export function seed() {
  db.users = []; db.farmerProfiles = []; db.buyerProfiles = [];
  db.listings = []; db.orders = []; db.payments = []; db.notifications = [];

  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 8);

  // --- Demo accounts (required, always present) ---
  const farmerDemoUser: User = { id: uuid(), email: "farmer@demo.com", passwordHash, role: "FARMER", name: "Ramesh Kumar", phone: "9000000001" };
  const buyerDemoUser: User = { id: uuid(), email: "buyer@demo.com", passwordHash, role: "BUYER", name: "Anjali Traders", phone: "9000000002" };
  const adminDemoUser: User = { id: uuid(), email: "admin@demo.com", passwordHash, role: "ADMIN", name: "Platform Admin", phone: "9000000003" };
  db.users.push(farmerDemoUser, buyerDemoUser, adminDemoUser);

  const farmerDemoProfile: FarmerProfile = { id: uuid(), userId: farmerDemoUser.id, location: "Medak", rating: 4.7 };
  const buyerDemoProfile: BuyerProfile = { id: uuid(), userId: buyerDemoUser.id, businessName: "Anjali Traders", location: "Hyderabad" };
  db.farmerProfiles.push(farmerDemoProfile);
  db.buyerProfiles.push(buyerDemoProfile);

  // --- Additional realistic Indian farmers ---
  const farmerNames = ["Lakshmi Devi", "Srinivas Reddy", "Anitha", "Mahesh"];
  const extraFarmerProfiles: FarmerProfile[] = farmerNames.map((name, i) => {
    const u: User = { id: uuid(), email: `${name.split(" ")[0].toLowerCase()}@kisandirect.com`, passwordHash, role: "FARMER", name };
    db.users.push(u);
    const fp: FarmerProfile = { id: uuid(), userId: u.id, location: LOCATIONS[i % LOCATIONS.length], rating: +(4 + Math.random()).toFixed(1) };
    db.farmerProfiles.push(fp);
    return fp;
  });

  const allFarmerProfiles = [farmerDemoProfile, ...extraFarmerProfiles];

  // --- Listings ---
  allFarmerProfiles.forEach((fp) => {
    CROPS.forEach((crop, i) => {
      if ((i + fp.location.length) % 2 === 0) return; // vary coverage
      const basePrice = { Tomato: 22, Onion: 18, Potato: 14, Rice: 32, Wheat: 24, Chilli: 60, Mango: 40 }[crop.name] || 20;
      db.listings.push({
        id: uuid(),
        farmerId: fp.id,
        crop: crop.name,
        category: crop.category,
        quantityKg: 300 + Math.round(Math.random() * 1200),
        expectedPriceKg: basePrice + Math.round(Math.random() * 6 - 2),
        harvestDate: daysFromNow(3 + Math.round(Math.random() * 10)),
        location: fp.location,
        quality: (["A", "B", "C"] as QualityGrade[])[Math.round(Math.random() * 2)],
        status: "ACTIVE",
        createdAt: daysFromNow(-Math.round(Math.random() * 20)),
      });
    });
  });

  // Ensure a big Tomato listing near Hyderabad exists from the demo farmer, used by the guided demo
  db.listings.push({
    id: uuid(), farmerId: farmerDemoProfile.id, crop: "Tomato", category: "Vegetable",
    quantityKg: 1000, expectedPriceKg: 24, harvestDate: daysFromNow(2), location: "Medak",
    quality: "A", status: "ACTIVE", createdAt: daysFromNow(-1),
  });

  // --- Some historical completed orders so dashboards have real numbers to aggregate ---
  const tomatoListings = db.listings.filter(l => l.crop === "Tomato");
  for (let i = 0; i < 6; i++) {
    const listing = tomatoListings[i % tomatoListings.length];
    const qty = 200 + Math.round(Math.random() * 500);
    const priceKg = listing.expectedPriceKg;
    const subtotal = qty * priceKg;
    const logisticsFee = Math.round(subtotal * 0.03);
    const platformFee = Math.round(subtotal * 0.01);
    const order: Order = {
      id: uuid(), buyerId: buyerDemoProfile.id,
      items: [{ listingId: listing.id, quantityKg: qty, priceKg }],
      subtotal, logisticsFee, platformFee, total: subtotal + logisticsFee + platformFee,
      status: "COMPLETED", isBulk: i % 2 === 0, createdAt: daysFromNow(-10 + i),
    };
    db.orders.push(order);
    db.payments.push({ id: uuid(), orderId: order.id, amount: order.total, status: "RELEASED", createdAt: order.createdAt, releasedAt: order.createdAt });
  }

  db.notifications.push(
    { id: uuid(), userId: farmerDemoUser.id, message: "Your Tomato listing was purchased.", read: false, createdAt: daysFromNow(-1) },
    { id: uuid(), userId: farmerDemoUser.id, message: "Tomato demand is predicted to increase in Hyderabad.", read: false, createdAt: daysFromNow(0) },
    { id: uuid(), userId: buyerDemoUser.id, message: "Route optimization saved ₹820 on your last order.", read: false, createdAt: daysFromNow(-1) },
  );
}

seed(); // seed on import so `npm run dev` works immediately

export function findUserByEmail(email: string) {
  return db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
}
export function findFarmerProfileByUserId(userId: string) {
  return db.farmerProfiles.find(f => f.userId === userId);
}
export function findBuyerProfileByUserId(userId: string) {
  return db.buyerProfiles.find(b => b.userId === userId);
}
