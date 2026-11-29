import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusCircle, IndianRupee, Package, Clock, CheckCircle2, TrendingUp } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

interface Dashboard {
  totalEarnings: number; activeListings: number; pendingOrders: number;
  completedOrders: number; avgSellingPrice: number; incomeImprovementPct: number;
}
interface Listing {
  id: string; crop: string; quantityKg: number; expectedPriceKg: number; status: string; location: string;
}

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Dashboard | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [priceRec, setPriceRec] = useState<any>(null);

  async function load() {
    const [d, l] = await Promise.all([
      api.get("/farmers/dashboard"),
      api.get("/farmers/listings"),
    ]);
    setStats(d.data);
    setListings(l.data);
    if (l.data[0]) {
      const p = await api.get(`/ai/price/${encodeURIComponent(l.data[0].crop)}`);
      setPriceRec(p.data);
    }
  }

  useEffect(() => { load(); }, []);

  const cards = stats && [
    { label: "Total Earnings", value: `₹${stats.totalEarnings.toLocaleString("en-IN")}`, icon: IndianRupee },
    { label: "Active Listings", value: stats.activeListings, icon: Package },
    { label: "Pending Orders", value: stats.pendingOrders, icon: Clock },
    { label: "Completed Orders", value: stats.completedOrders, icon: CheckCircle2 },
    { label: "Avg. Selling Price", value: `₹${stats.avgSellingPrice}/kg`, icon: TrendingUp },
    { label: "Income Improvement", value: `+${stats.incomeImprovementPct}%`, icon: TrendingUp },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
          <p className="text-gray-500 text-sm">Here's how your produce is performing.</p>
        </div>
        <Link to="/farmer/add-produce" className="btn-primary flex items-center gap-2">
          <PlusCircle className="w-4 h-4" /> Add Produce
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {cards?.map((c) => (
          <div key={c.label} className="card">
            <c.icon className="w-5 h-5 text-brand-600 mb-2" />
            <p className="text-lg font-bold text-gray-900">{c.value}</p>
            <p className="text-xs text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>

      {priceRec && (
        <div className="card mb-8 bg-brand-50 border-brand-100">
          <p className="text-xs font-medium text-brand-700 uppercase tracking-wide">{priceRec.label}</p>
          <p className="text-gray-800 mt-1">
            Current market price for <strong>{priceRec.crop}</strong>: ₹{priceRec.currentPriceKg}/kg. Predicted: ₹{priceRec.predictedPriceKg}/kg.
          </p>
          <p className="text-gray-800 font-medium mt-1">
            Recommended selling range: ₹{priceRec.recommendedMinKg}–₹{priceRec.recommendedMaxKg}/kg
          </p>
        </div>
      )}

      <h2 className="font-semibold text-gray-900 mb-3">Your Listings</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((l) => (
          <div key={l.id} className="card">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-gray-900">{l.crop}</p>
                <p className="text-sm text-gray-500">{l.location}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${l.status === "ACTIVE" ? "bg-brand-100 text-brand-700" : "bg-gray-100 text-gray-500"}`}>
                {l.status}
              </span>
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-gray-500">{l.quantityKg} kg available</span>
              <span className="font-medium text-gray-900">₹{l.expectedPriceKg}/kg</span>
            </div>
          </div>
        ))}
        {listings.length === 0 && <p className="text-gray-400 text-sm">No listings yet. Add your first produce listing.</p>}
      </div>
    </div>
  );
}
