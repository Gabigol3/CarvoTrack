"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { Furnace } from "@/types/furnace";
import type { Lot } from "@/types/lot";
import type { Order } from "@/types/order";
import type { HistoryRecord } from "@/types/history";

// ─── Seed Data (coerente entre si) ────────────────────────────────
const SEED_FURNACES: Furnace[] = [];
const SEED_LOTS: Lot[] = [];
const SEED_ORDERS: Order[] = [];
const SEED_HISTORY: HistoryRecord[] = [];

// ─── Context Interface ─────────────────────────────────────────────
interface DataContextType {
  // Data
  furnaces: Furnace[];
  lots: Lot[];
  orders: Order[];
  history: HistoryRecord[];

  // Computed metrics (derived from real data)
  metrics: {
    activeFurnaces: number;
    totalFurnaces: number;
    activeLots: number;
    completedLotsThisMonth: number;
    totalProductionKgThisMonth: number;
    avgYieldPercentage: number;
    pendingOrders: number;
    co2ReducedKg: number;
  };

  // Mutations
  addFurnace: (furnace: Furnace) => void;
  updateFurnace: (id: string, patch: Partial<Furnace>) => void;
  addLot: (lot: Lot) => void;
  updateLot: (id: string, patch: Partial<Lot>) => void;
  addOrder: (order: Order) => void;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  addHistory: (record: HistoryRecord) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = "carvotrack_data_v3";

function loadFromStorage(): { furnaces: Furnace[]; lots: Lot[]; orders: Order[]; history: HistoryRecord[] } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // corrupted, reset
  }
  return null;
}

function saveToStorage(data: { furnaces: Furnace[]; lots: Lot[]; orders: Order[]; history: HistoryRecord[] }) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded or private mode
  }
}

// ─── Provider ─────────────────────────────────────────────────────
export function DataProvider({ children }: { children: ReactNode }) {
  const stored = loadFromStorage();

  const [furnaces, setFurnaces] = useState<Furnace[]>(stored?.furnaces ?? SEED_FURNACES);
  const [lots, setLots] = useState<Lot[]>(stored?.lots ?? SEED_LOTS);
  const [orders, setOrders] = useState<Order[]>(stored?.orders ?? SEED_ORDERS);
  const [history, setHistory] = useState<HistoryRecord[]>(stored?.history ?? SEED_HISTORY);

  const persist = useCallback(
    (f: Furnace[], l: Lot[], o: Order[], h: HistoryRecord[]) => saveToStorage({ furnaces: f, lots: l, orders: o, history: h }),
    []
  );

  // ── Furnace mutations ──
  const addFurnace = useCallback((furnace: Furnace) => {
    setFurnaces((prev) => {
      const next = [furnace, ...prev];
      persist(next, lots, orders, history);
      return next;
    });
  }, [lots, orders, history, persist]);

  const updateFurnace = useCallback((id: string, patch: Partial<Furnace>) => {
    setFurnaces((prev) => {
      const next = prev.map((f) => (f.id === id ? { ...f, ...patch } : f));
      persist(next, lots, orders, history);
      return next;
    });
  }, [lots, orders, history, persist]);

  // ── Lot mutations ──
  const addLot = useCallback((lot: Lot) => {
    setLots((prev) => {
      const next = [lot, ...prev];
      persist(furnaces, next, orders, history);
      return next;
    });
  }, [furnaces, orders, history, persist]);

  const updateLot = useCallback((id: string, patch: Partial<Lot>) => {
    setLots((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, ...patch } : l));
      persist(furnaces, next, orders, history);
      return next;
    });
  }, [furnaces, orders, history, persist]);

  // ── Order mutations ──
  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => {
      const next = [order, ...prev];
      persist(furnaces, lots, next, history);
      return next;
    });
  }, [furnaces, lots, history, persist]);

  const updateOrder = useCallback((id: string, patch: Partial<Order>) => {
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, ...patch } : o));
      persist(furnaces, lots, next, history);
      return next;
    });
  }, [furnaces, lots, history, persist]);

  // ── History mutations ──
  const addHistory = useCallback((record: HistoryRecord) => {
    setHistory((prev) => {
      const next = [record, ...prev];
      persist(furnaces, lots, orders, next);
      return next;
    });
  }, [furnaces, lots, orders, persist]);

  // ── Computed metrics ──
  const metrics = useMemo(() => {
    const activeFurnaces = furnaces.filter(
      (f) => f.status === "producing"
    ).length;
    const totalFurnaces = furnaces.length;
    const activeLots = lots.filter((l) => l.status !== "completed" && l.status !== "cancelled").length;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const completedThisMonth = lots.filter(
      (l) => l.status === "completed" && l.completedAt && new Date(l.completedAt) >= startOfMonth
    );
    const completedLotsThisMonth = completedThisMonth.length;
    const totalProductionKgThisMonth = completedThisMonth.reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0);
    const yieldsWithData = lots.filter((l) => l.yieldPercentage !== null);
    const avgYieldPercentage =
      yieldsWithData.length > 0
        ? yieldsWithData.reduce((acc, l) => acc + (l.yieldPercentage ?? 0), 0) / yieldsWithData.length
        : 0; // Changed default from 33.2 to 0 when there's no data
    const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "approved").length;
    const totalFinalKg = lots.filter(l => l.finalWeightKg !== null).reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0);
    const co2ReducedKg = Math.round(totalFinalKg * 1.4);

    return {
      activeFurnaces,
      totalFurnaces,
      activeLots,
      completedLotsThisMonth,
      totalProductionKgThisMonth,
      avgYieldPercentage,
      pendingOrders,
      co2ReducedKg,
    };
  }, [furnaces, lots, orders]);

  return (
    <DataContext.Provider
      value={{
        furnaces,
        lots,
        orders,
        history,
        metrics,
        addFurnace,
        updateFurnace,
        addLot,
        updateLot,
        addOrder,
        updateOrder,
        addHistory,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
