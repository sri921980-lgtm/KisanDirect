import { Link, useNavigate } from "react-router-dom";
import { Leaf, Bell, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    api.get("/notifications").then(({ data }) => setUnread(data.unreadCount)).catch(() => {});
  }, [user]);

  return (
    <nav className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-semibold text-brand-700 text-lg">
          <Leaf className="w-5 h-5" /> KisanDirect
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/marketplace" className="text-gray-600 hover:text-brand-700">Marketplace</Link>
          {user?.role === "FARMER" && <Link to="/farmer" className="text-gray-600 hover:text-brand-700">Farmer Dashboard</Link>}
          {user?.role === "BUYER" && <Link to="/buyer" className="text-gray-600 hover:text-brand-700">Buyer Dashboard</Link>}
          {user?.role === "ADMIN" && <Link to="/admin" className="text-gray-600 hover:text-brand-700">Admin</Link>}
          {user && (
            <div className="relative">
              <Bell className="w-5 h-5 text-gray-500" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{unread}</span>
              )}
            </div>
          )}
          {user ? (
            <button
              onClick={() => { logout(); navigate("/"); }}
              className="flex items-center gap-1 text-gray-600 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          ) : (
            <Link to="/login" className="btn-primary text-sm">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
