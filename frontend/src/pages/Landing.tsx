import { Link, useNavigate } from "react-router-dom";
import { TrendingUp, Brain, Truck, Eye, ShieldCheck, ArrowDown, PlayCircle } from "lucide-react";

const features = [
  { icon: TrendingUp, title: "Direct Marketplace", desc: "Farmers list produce directly; buyers purchase without unnecessary intermediaries." },
  { icon: Brain, title: "AI Demand Forecasting", desc: "Prototype prediction models estimate crop demand and recommend fair selling prices." },
  { icon: Truck, title: "Smart Logistics", desc: "Greedy route optimization reduces distance, fuel, and delivery cost." },
  { icon: Eye, title: "Transparent Pricing", desc: "Every order shows a clear breakdown: produce cost, logistics, and platform fee." },
  { icon: ShieldCheck, title: "Secure Payments", desc: "A prototype escrow simulation protects both farmer and buyer during the transaction." },
];

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div>
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
          Connecting Farmers Directly to the Market.
        </h1>
        <p className="mt-5 text-lg text-gray-600 max-w-2xl mx-auto">
          Better prices for farmers. Fair prices for buyers. Smarter supply chains for everyone.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/marketplace" className="btn-primary">Explore Marketplace</Link>
          <Link to="/login?role=FARMER" className="btn-secondary">I'm a Farmer</Link>
          <Link to="/login?role=BUYER" className="btn-secondary">I'm a Buyer</Link>
          <button onClick={() => navigate("/login?demo=1")} className="flex items-center gap-2 text-brand-700 font-medium px-5 py-2.5">
            <PlayCircle className="w-5 h-5" /> Start Demo
          </button>
        </div>

        <div className="mt-16 flex flex-col items-center gap-2 text-gray-500 font-medium">
          <span className="px-4 py-2 rounded-xl bg-brand-50 text-brand-700">FARMER</span>
          <ArrowDown className="w-4 h-4" />
          <span className="px-4 py-2 rounded-xl bg-brand-50 text-brand-700">DIRECT MARKETPLACE</span>
          <ArrowDown className="w-4 h-4" />
          <span className="px-4 py-2 rounded-xl bg-brand-50 text-brand-700">BUYER</span>
        </div>
      </section>

      <section className="bg-white border-y border-gray-100 py-16">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 lg:grid-cols-5 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card">
              <f.icon className="w-8 h-8 text-brand-600 mb-3" />
              <h3 className="font-semibold text-gray-900">{f.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
