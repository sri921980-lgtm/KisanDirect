import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [qty, setQty] = useState(100);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState<any>(null);

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => setItem(data));
  }, [id]);

  if (!item) return <div className="max-w-4xl mx-auto px-6 py-10 text-gray-400">Loading...</div>;

  const subtotal = qty * item.expectedPriceKg;
  const logistics = Math.round(subtotal * 0.06);
  const platform = Math.round(subtotal * 0.02);
  const total = subtotal + logistics + platform;

  async function placeOrder(isBulk: boolean) {
    setError("");
    if (!user) { navigate("/login?role=BUYER"); return; }
    if (user.role !== "BUYER") { setError("Only buyer accounts can place orders."); return; }
    setPlacing(true);
    try {
      const { data } = await api.post("/orders", { items: [{ listingId: item.id, quantityKg: qty }], isBulk });
      setOrderResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <h1 className="text-2xl font-bold text-gray-900">{item.crop}</h1>
        <p className="text-gray-500">{item.location} · Sold by {item.farmerName} (★ {item.farmerRating})</p>

        <div className="card mt-5 grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-gray-400">Quantity Available</p><p className="font-medium text-gray-900">{item.quantityKg} kg</p></div>
          <div><p className="text-gray-400">Price</p><p className="font-medium text-gray-900">₹{item.expectedPriceKg}/kg</p></div>
          <div><p className="text-gray-400">Quality</p><p className="font-medium text-gray-900">Grade {item.quality}</p></div>
          <div><p className="text-gray-400">Harvest Date</p><p className="font-medium text-gray-900">{new Date(item.harvestDate).toLocaleDateString()}</p></div>
          <div><p className="text-gray-400">Market Average</p><p className="font-medium text-gray-900">₹{item.marketAverage}/kg</p></div>
          <div><p className="text-gray-400">Estimated Delivery</p><p className="font-medium text-gray-900">{item.estimatedDeliveryDays} day(s)</p></div>
        </div>
      </div>

      <div className="card h-fit">
        {orderResult ? (
          <div>
            <p className="font-semibold text-brand-700">Order placed!</p>
            <p className="text-sm text-gray-500 mt-1">Order #{orderResult.id.slice(0, 8)} — status: {orderResult.status}</p>
            <p className="text-sm text-gray-500">Total: ₹{orderResult.total.toLocaleString("en-IN")}</p>
            <button className="btn-primary w-full mt-4" onClick={() => navigate("/buyer")}>Go to Buyer Dashboard</button>
          </div>
        ) : (
          <>
            <label className="text-sm text-gray-600">Quantity (kg)</label>
            <input type="number" className="input mt-1 mb-4" value={qty} min={1} max={item.quantityKg} onChange={(e) => setQty(Number(e.target.value))} />

            <div className="text-sm space-y-1 border-t border-gray-100 pt-3">
              <div className="flex justify-between"><span className="text-gray-500">Produce ({qty} kg × ₹{item.expectedPriceKg})</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Logistics</span><span>₹{logistics.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Platform Fee</span><span>₹{platform.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-100 pt-2"><span>Total</span><span>₹{total.toLocaleString("en-IN")}</span></div>
            </div>

            {error && <p className="text-sm text-red-600 mt-2">{error}</p>}

            <button disabled={placing} onClick={() => placeOrder(false)} className="btn-primary w-full mt-4">{placing ? "Placing..." : "BUY NOW"}</button>
            <button disabled={placing} onClick={() => placeOrder(true)} className="btn-secondary w-full mt-2">ADD TO BULK ORDER</button>
            <button className="btn-secondary w-full mt-2">CONTACT FARMER</button>
          </>
        )}
      </div>
    </div>
  );
}
