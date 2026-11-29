import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

export type Role = "FARMER" | "BUYER" | "ADMIN";
export interface AuthUser { id: string; name: string; email: string; role: Role; }

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (data: { email: string; password: string; name: string; role: Role; location?: string }) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("kd_token");
    const cached = localStorage.getItem("kd_user");
    if (token && cached) {
      setUser(JSON.parse(cached));
    }
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("kd_token", data.token);
    localStorage.setItem("kd_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user as AuthUser;
  }

  async function register(payload: { email: string; password: string; name: string; role: Role; location?: string }) {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("kd_token", data.token);
    localStorage.setItem("kd_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user as AuthUser;
  }

  function logout() {
    localStorage.removeItem("kd_token");
    localStorage.removeItem("kd_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
