import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

const CATEGORIES = ["Vegetable", "Grain", "Spice", "Fruit"];
const QUALITIES = ["A", "B", "C"];

export default function AddProduce() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    crop: "", category: "Vegetable", quantityKg: "", expectedPriceKg: "",
    harvestDate: "", location: "", quality: "A", imageUrl: "",
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  function update(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSuccess(false);
    setBusy(true);
    try {
      await api.post("/farmers/listings", {
        ...form,
        quantityKg: Number(form.quantityKg),
        expectedPriceKg: Number(form.expectedPriceKg),
      });
      setSuccess(true);
      setTimeout(() => navigate("/farmer"), 1200);
    } catch (err: any) {
      setErrors(err.response?.data?.details || [err.message]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Add Produce</h1>
      <p className="text-gray-500 mb-6">List your crop for buyers to discover.</p>

      <form onSubmit={submit} className="card flex flex-col gap-4">
        <div>
          <label className="text-sm text-gray-600">Crop Name</label>
          <input className="input mt-1" value={form.crop} onChange={(e) => update("crop", e.target.value)} placeholder="e.g. Tomato" />
        </div>
        <div>
          <label className="text-sm text-gray-600">Category</label>
          <select className="input mt-1" value={form.category} onChange={(e) => update("category", e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-600">Quantity (kg)</label>
            <input type="number" className="input mt-1" value={form.quantityKg} onChange={(e) => update("quantityKg", e.target.value)} placeholder="500" />
          </div>
          <div>
            <label className="text-sm text-gray-600">Expected Price (₹/kg)</label>
            <input type="number" className="input mt-1" value={form.expectedPriceKg} onChange={(e) => update("expectedPriceKg", e.target.value)} placeholder="24" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-600">Harvest Date</label>
            <input type="date" className="input mt-1" value={form.harvestDate} onChange={(e) => update("harvestDate", e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Quality Grade</label>
            <select className="input mt-1" value={form.quality} onChange={(e) => update("quality", e.target.value)}>
              {QUALITIES.map((q) => <option key={q}>{q}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm text-gray-600">Location</label>
          <input className="input mt-1" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Medak" />
        </div>
        <div>
          <label className="text-sm text-gray-600">Image URL (optional)</label>
          <input className="input mt-1" value={form.imageUrl} onChange={(e) => update("imageUrl", e.target.value)} placeholder="https://..." />
        </div>

        {errors.length > 0 && (
          <ul className="text-sm text-red-600 list-disc pl-5">
            {errors.map((er) => <li key={er}>{er}</li>)}
          </ul>
        )}
        {success && <p className="text-sm text-brand-700 font-medium">Listing published successfully!</p>}

        <button className="btn-primary" disabled={busy}>{busy ? "Publishing..." : "Publish Listing"}</button>
      </form>
    </div>
  );
}
