"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from "react";
import type { Furnace } from "@/types/furnace";
import type { Lot } from "@/types/lot";
import type { Order } from "@/types/order";
import type { HistoryRecord } from "@/types/history";
import type { Sensor } from "@/types/sensor";

// ─── Seed Data (coerente entre si) ────────────────────────────────
const SEED_FURNACES: Furnace[] = [];
const SEED_LOTS: Lot[] = [];
const SEED_ORDERS: Order[] = [];
const SEED_HISTORY: HistoryRecord[] = [];
const SEED_SENSORS: Sensor[] = [];

// ─── Context Interface ─────────────────────────────────────────────
interface DataContextType {
  // Data
  furnaces: Furnace[];
  lots: Lot[];
  orders: Order[];
  history: HistoryRecord[];
  sensors: Sensor[];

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
    activeSensors: number;
    totalSensors: number;
  };

  // Mutations
  addFurnace: (furnace: Furnace) => void;
  updateFurnace: (id: string, patch: Partial<Furnace>) => void;
  addLot: (lot: Lot) => void;
  updateLot: (id: string, patch: Partial<Lot>) => void;
  addOrder: (order: Order) => void;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  addHistory: (record: HistoryRecord) => void;
  addSensor: (sensor: Sensor) => void;
  updateSensor: (id: string, patch: Partial<Sensor>) => void;
  deleteSensor: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = "carvotrack_data_v5";

function loadFromStorage(): { furnaces: Furnace[]; lots: Lot[]; orders: Order[]; history: HistoryRecord[]; sensors: Sensor[] } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // corrupted, reset
  }
  return null;
}

function saveToStorage(data: { furnaces: Furnace[]; lots: Lot[]; orders: Order[]; history: HistoryRecord[]; sensors: Sensor[] }) {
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
  const [sensors, setSensors] = useState<Sensor[]>(stored?.sensors ?? SEED_SENSORS);

  useEffect(() => {
    saveToStorage({ furnaces, lots, orders, history, sensors });
  }, [furnaces, lots, orders, history, sensors]);

  // ── Furnace mutations ──
  const addFurnace = useCallback((furnace: Furnace) => {
    setFurnaces((prev) => [furnace, ...prev]);
  }, []);

  const updateFurnace = useCallback((id: string, patch: Partial<Furnace>) => {
    setFurnaces((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }, []);

  // ── Lot mutations ──
  const addLot = useCallback((lot: Lot) => {
    setLots((prev) => [lot, ...prev]);
  }, []);

  const updateLot = useCallback((id: string, patch: Partial<Lot>) => {
    setLots((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }, []);

  // ── Order mutations ──
  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const updateOrder = useCallback((id: string, patch: Partial<Order>) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  // ── History mutations ──
  const addHistory = useCallback((record: HistoryRecord) => {
    setHistory((prev) => [record, ...prev]);
  }, []);

  // ── Sensor mutations ──
  const addSensor = useCallback((sensor: Sensor) => {
    setSensors((prev) => [sensor, ...prev]);
  }, []);

  const updateSensor = useCallback((id: string, patch: Partial<Sensor>) => {
    setSensors((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const deleteSensor = useCallback((id: string) => {
    setSensors((prev) => prev.filter((s) => s.id !== id));
  }, []);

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
        : 0; 
    const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "approved").length;
    const totalFinalKg = lots.filter(l => l.finalWeightKg !== null).reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0);
    const co2ReducedKg = Math.round(totalFinalKg * 1.4);

    const activeSensors = sensors.filter(s => s.status === 'active').length;
    const totalSensors = sensors.length;

    return {
      activeFurnaces,
      totalFurnaces,
      activeLots,
      completedLotsThisMonth,
      totalProductionKgThisMonth,
      avgYieldPercentage,
      pendingOrders,
      co2ReducedKg,
      activeSensors,
      totalSensors,
    };
  }, [furnaces, lots, orders, sensors]);

  return (
    <DataContext.Provider
      value={{
        furnaces,
        lots,
        orders,
        history,
        sensors,
        metrics,
        addFurnace,
        updateFurnace,
        addLot,
        updateLot,
        addOrder,
        updateOrder,
        addHistory,
        addSensor,
        updateSensor,
        deleteSensor,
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
