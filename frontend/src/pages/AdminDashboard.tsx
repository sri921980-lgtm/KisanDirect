import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { api } from "../lib/api";

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [supplyDemand, setSupplyDemand] = useState<any>(null);
  const [resetting, setResetting] = useState(false);

  async function load() {
    const [m, a, s] = await Promise.all([
      api.get("/admin/metrics"), api.get("/admin/analytics"), api.get("/admin/supply-demand"),
    ]);
    setMetrics(m.data); setAnalytics(a.data); setSupplyDemand(s.data);
  }
  useEffect(() => { load(); }, []);

  async function resetDemo() {
    setResetting(true);
    try {
      await api.post("/demo/reset");
      await load();
    } finally {
      setResetting(false);
    }
  }

  if (!metrics) return <div className="max-w-6xl mx-auto px-6 py-10 text-gray-400">Loading...</div>;

  const cropDemandData = Object.entries(analytics.cropDemand).map(([crop, kg]) => ({ crop, kg }));
  const transactionData = analytics.transactionsOverTime.map((d: any) => ({ date: d.date.slice(5), count: d.count }));

  const cards = [
    ["Registered Farmers", metrics.registeredFarmers],
    ["Active Buyers", metrics.activeBuyers],
    ["Total Transactions", metrics.totalTransactions],
    ["Total Produce Volume", `${metrics.totalProduceVolumeKg.toLocaleString("en-IN")} kg`],
    ["Farmer Earnings", `₹${metrics.farmerEarnings.toLocaleString("en-IN")}`],
    ["Consumer Savings", `₹${metrics.consumerSavings.toLocaleString("en-IN")}`],
    ["Logistics Savings", `₹${metrics.logisticsSavings.toLocaleString("en-IN")}`],
    ["Food Waste Reduction", `${metrics.foodWasteReductionPct} pts`],
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin / Government Monitoring</h1>
        <button onClick={resetDemo} disabled={resetting} className="btn-secondary">
          {resetting ? "Resetting..." : "Reset Demo"}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map(([label, value]) => (
          <div key={label as string} className="card">
            <p className="text-lg font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <p className="font-semibold text-gray-900 mb-2">Transactions Over Time (14 days)</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={transactionData}>
              <XAxis dataKey="date" fontSize={11} />
              <YAxis allowDecimals={false} fontSize={11} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#25824a" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <p className="font-semibold text-gray-900 mb-2">Crop Demand (kg ordered)</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={cropDemandData}>
              <XAxis dataKey="crop" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Bar dataKey="kg" fill="#2f9e5c" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <p className="font-semibold text-gray-900 mb-3">Regional Supply-Demand</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400">
              <th className="pb-2">Region</th><th className="pb-2">Crop</th><th className="pb-2">Supply</th><th className="pb-2">Demand</th>
            </tr>
          </thead>
          <tbody>
            {supplyDemand.rows.map((r: any) => (
              <tr key={r.region} className="border-t border-gray-100">
                <td className="py-2 font-medium text-gray-900">{r.region}</td>
                <td className="py-2">{r.crop}</td>
                <td className="py-2">{r.supply}</td>
                <td className="py-2">{r.demand}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {supplyDemand.recommendations.length > 0 && (
          <ul className="mt-3 text-sm text-brand-700 list-disc pl-5">
            {supplyDemand.recommendations.map((r: string) => <li key={r}>{r}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
