import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DEMO_ACCOUNTS = [
  { label: "Farmer Demo", email: "farmer@demo.com", role: "FARMER" },
  { label: "Buyer Demo", email: "buyer@demo.com", role: "BUYER" },
  { label: "Admin Demo", email: "admin@demo.com", role: "ADMIN" },
];
const DEMO_PASSWORD = "demo1234";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function doLogin(e?: string, p?: string) {
    setError("");
    setBusy(true);
    try {
      const user = await login(e || email, p || password);
      if (user.role === "FARMER") navigate("/farmer");
      else if (user.role === "BUYER") navigate("/buyer");
      else navigate("/admin");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const preferredRole = params.get("role");

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
      <p className="text-gray-500 mb-6">Login to KisanDirect</p>

      <div className="card mb-6">
        <p className="text-sm font-medium text-gray-700 mb-3">Quick demo login</p>
        <div className="flex flex-col gap-2">
          {DEMO_ACCOUNTS
            .sort((a, b) => (a.role === preferredRole ? -1 : b.role === preferredRole ? 1 : 0))
            .map((acc) => (
            <button
              key={acc.email}
              disabled={busy}
              onClick={() => doLogin(acc.email, DEMO_PASSWORD)}
              className="btn-secondary text-left flex justify-between items-center"
            >
              <span>{acc.label}</span>
              <span className="text-xs text-gray-400">{acc.email}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">Demo password: {DEMO_PASSWORD}</p>
      </div>

      <div className="card">
        <p className="text-sm font-medium text-gray-700 mb-3">Or sign in manually</p>
        <form onSubmit={(e) => { e.preventDefault(); doLogin(); }} className="flex flex-col gap-3">
          <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn-primary" disabled={busy}>{busy ? "Signing in..." : "Login"}</button>
        </form>
      </div>
      <p className="text-sm text-gray-500 mt-4 text-center">
        No registration needed for the demo — use the quick login buttons above. <Link to="/" className="text-brand-700">Back home</Link>
      </p>
    </div>
  );
}
