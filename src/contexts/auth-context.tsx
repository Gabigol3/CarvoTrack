"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { User, AuthState, UserRole } from "@/types/user";

// ─── Default admin user for development ───────────────────────────
const DEFAULT_USER: User = {
  id: "usr_001",
  name: "João Silva",
  email: "joao.silva@carvotrack.com",
  role: "admin",
  unitId: "unit_001",
  unitName: "Unidade Matriz",
  avatarInitials: "JS",
  status: "active",
  createdAt: "2025-01-15T08:00:00Z",
  lastAccessAt: "2025-01-15T08:00:00Z",
};

// ─── Context ──────────────────────────────────────────────────────
interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "carvotrack_auth";

const INITIAL_AUTH_STATE: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

// ─── Provider ─────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(INITIAL_AUTH_STATE);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const user = JSON.parse(stored) as User;
        setState({ user, isAuthenticated: true, isLoading: false });
        return;
      }
    } catch {
      // ignore corrupted storage
    }
    setState({ user: null, isAuthenticated: false, isLoading: false });
  }, []);

  const login = useCallback(async (email: string, _password: string): Promise<boolean> => {
    // Simulated login — accepts any email/password combo
    void _password;
    await new Promise((r) => setTimeout(r, 800));

    const initials = email
      .split("@")[0]
      .split(".")
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2);

    const user: User = {
      ...DEFAULT_USER,
      email,
      name: email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      avatarInitials: initials || "CT",
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    setState({ user, isAuthenticated: true, isLoading: false });
    return true;
  }, []);

  const register = useCallback(
    async (name: string, email: string, _password: string, role: UserRole): Promise<boolean> => {
      void _password;
      await new Promise((r) => setTimeout(r, 1000));

      const initials = name
        .split(" ")
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2);

      const user: User = {
        id: `usr_${Date.now()}`,
        name,
        email,
        role,
        unitId: "unit_001",
        unitName: "Unidade Matriz",
        avatarInitials: initials || "CT",
        status: "active",
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      setState({ user, isAuthenticated: true, isLoading: false });
      return true;
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ user: null, isAuthenticated: false, isLoading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
