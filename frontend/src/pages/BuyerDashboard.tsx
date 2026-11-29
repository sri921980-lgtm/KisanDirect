import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const STEPS = ["PENDING", "ACCEPTED", "PACKED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "COMPLETED"];

export default function BuyerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);

  async function load() {
    const { data } = await api.get("/orders");
    setOrders(data.sort((a: any, b: any) => +new Date(b.createdAt) - +new Date(a.createdAt)));
  }
  useEffect(() => { load(); }, []);

  const activeOrders = orders.filter(o => !["COMPLETED", "CANCELLED"].includes(o.status)).length;
  const completedOrders = orders.filter(o => o.status === "COMPLETED").length;
  const totalSpending = orders.filter(o => o.status === "COMPLETED").reduce((s, o) => s + o.total, 0);
  const pendingDeliveries = orders.filter(o => ["PICKED_UP", "IN_TRANSIT"].includes(o.status)).length;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
          <p className="text-gray-500 text-sm">Track your orders and savings.</p>
        </div>
        <Link to="/marketplace" className="btn-primary">Browse Marketplace</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card"><p className="text-lg font-bold text-gray-900">{activeOrders}</p><p className="text-xs text-gray-500">Active Orders</p></div>
        <div className="card"><p className="text-lg font-bold text-gray-900">{completedOrders}</p><p className="text-xs text-gray-500">Completed Orders</p></div>
        <div className="card"><p className="text-lg font-bold text-gray-900">₹{totalSpending.toLocaleString("en-IN")}</p><p className="text-xs text-gray-500">Total Spending</p></div>
        <div className="card"><p className="text-lg font-bold text-gray-900">{pendingDeliveries}</p><p className="text-xs text-gray-500">Pending Deliveries</p></div>
      </div>

      <h2 className="font-semibold text-gray-900 mb-3">Your Orders</h2>
      <div className="flex flex-col gap-4">
        {orders.map((o) => (
          <div key={o.id} className="card">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-medium text-gray-900">Order #{o.id.slice(0, 8)}</p>
                <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()} {o.isBulk && "· Bulk order"}</p>
              </div>
              <span className="font-semibold text-gray-900">₹{o.total.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex gap-1">
              {STEPS.map((s, i) => (
                <div key={s} className={`flex-1 h-1.5 rounded-full ${STEPS.indexOf(o.status) >= i ? "bg-brand-500" : "bg-gray-100"}`} />
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">{o.status.replace("_", " ")}</p>
            {o.payment && <p className="text-xs text-gray-400 mt-1">Payment: {o.payment.status}</p>}
          </div>
        ))}
        {orders.length === 0 && <p className="text-gray-400 text-sm">No orders yet — visit the marketplace to place one.</p>}
      </div>
    </div>
  );
}
