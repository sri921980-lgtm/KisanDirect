import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { api } from "../lib/api";

interface Item {
  id: string; crop: string; farmerName: string; location: string; quantityKg: number;
  expectedPriceKg: number; marketAverage: number; savings: number; quality: string;
  estimatedDeliveryDays: number;
}

export default function Marketplace() {
  const [items, setItems] = useState<Item[]>([]);
  const [crop, setCrop] = useState("");
  const [location, setLocation] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/products", { params: { crop: crop || undefined, location: location || undefined, sortBy } });
      setItems(data.items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [sortBy]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Marketplace</h1>
      <p className="text-gray-500 mb-6">Buy directly from verified farmers and FPOs.</p>

      <div className="card mb-6 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[160px]">
          <label className="text-xs text-gray-500">Crop</label>
          <input className="input mt-1" placeholder="e.g. Tomato" value={crop} onChange={(e) => setCrop(e.target.value)} />
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="text-xs text-gray-500">Location</label>
          <input className="input mt-1" placeholder="e.g. Medak" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <div className="min-w-[160px]">
          <label className="text-xs text-gray-500">Sort By</label>
          <select className="input mt-1" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="quantity_desc">Quantity: High to Low</option>
          </select>
        </div>
        <button onClick={load} className="btn-primary flex items-center gap-2"><Search className="w-4 h-4" /> Search</button>
      </div>

      {loading && <p className="text-gray-400 text-sm">Loading...</p>}
      {!loading && items.length === 0 && <p className="text-gray-400 text-sm">No produce matches your search.</p>}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((it) => (
          <div key={it.id} className="card flex flex-col">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-gray-900">{it.crop}</p>
                <p className="text-xs text-gray-500">{it.farmerName} · {it.location}</p>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-brand-100 text-brand-700">Grade {it.quality}</span>
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-gray-500">{it.quantityKg} kg available</span>
              <span className="font-semibold text-gray-900">₹{it.expectedPriceKg}/kg</span>
            </div>
            <div className="mt-1 text-xs text-gray-400">
              Market avg ₹{it.marketAverage}/kg · Est. delivery {it.estimatedDeliveryDays}d
            </div>
            {it.savings > 0 && <p className="text-xs text-brand-600 mt-1">You save ~₹{it.savings.toLocaleString("en-IN")} on this order</p>}
            <Link to={`/marketplace/${it.id}`} className="btn-secondary text-center mt-4">View Details</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
