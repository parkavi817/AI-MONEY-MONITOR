import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authApi } from "@/lib/api";
import { useNavigate } from "react-router-dom";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("user_profile");
    if (saved) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await authApi.login({ email, password });
    const u = { id: data._id, name: data.name, email: data.email };
    setUser(u);
    localStorage.setItem("user_profile", JSON.stringify(u));
    localStorage.setItem("token", data.token);
  };

  const signup = async (name: string, email: string, password: string) => {
    const data = await authApi.signup({ name, email, password });
    const u = { id: data._id, name: data.name, email: data.email };
    setUser(u);
    localStorage.setItem("user_profile", JSON.stringify(u));
    localStorage.setItem("token", data.token);
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem("user_profile");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
