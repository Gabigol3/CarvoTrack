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
import type { Furnace, FurnaceOperationalStatus } from "@/types/furnace";
import type { Lot } from "@/types/lot";
import type { Order } from "@/types/order";
import type { HistoryRecord } from "@/types/history";
import type { Sensor } from "@/types/sensor";
import { loadInitialDataAction } from "@/actions/sync";
import { estimateCo2AvoidedKg } from "@/lib/carbon";
import {
  createFurnaceAction,
  updateFurnaceAction,
  deleteFurnaceAction,
} from "@/actions/furnaces";
import {
  createLotAction,
  updateLotAction,
  deleteLotAction,
} from "@/actions/lots";
import {
  createSensorAction,
  updateSensorAction,
  deleteSensorAction,
} from "@/actions/sensors";
import {
  createOrderAction,
  updateOrderAction,
  deleteOrderAction,
} from "@/actions/orders";

// ─── Seed Data (Inicia vazio conforme regra de dados reais) ─────────────
const SEED_FURNACES: Furnace[] = [];
const SEED_LOTS: Lot[] = [];
const SEED_ORDERS: Order[] = [];
const SEED_HISTORY: HistoryRecord[] = [];
const SEED_SENSORS: Sensor[] = [];

export const ACTIVE_FURNACE_STATUSES: FurnaceOperationalStatus[] = [
  "carbonization",
  "drying",
  "cooling",
  "loading",
  "producing",
];

// ─── Context Interface ─────────────────────────────────────────────
export interface CarvoTrackStorageData {
  furnaces: Furnace[];
  lots: Lot[];
  orders: Order[];
  history: HistoryRecord[];
  sensors: Sensor[];
}

interface DataContextType {
  // Data
  furnaces: Furnace[];
  lots: Lot[];
  orders: Order[];
  history: HistoryRecord[];
  sensors: Sensor[];
  isHydrated: boolean;
  isLoadingDb: boolean;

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

  // Mutations com persistência no PostgreSQL
  addFurnace: (furnace: Furnace) => Promise<boolean>;
  updateFurnace: (id: string, patch: Partial<Furnace>) => Promise<boolean>;
  deleteFurnace: (id: string) => Promise<boolean>;
  addLot: (lot: Lot) => Promise<boolean>;
  updateLot: (id: string, patch: Partial<Lot>) => Promise<boolean>;
  deleteLot: (id: string) => Promise<boolean>;
  addOrder: (order: Order) => Promise<boolean>;
  updateOrder: (id: string, patch: Partial<Order>) => Promise<boolean>;
  deleteOrder: (id: string) => Promise<boolean>;
  addHistory: (record: HistoryRecord) => void;
  deleteHistory: (id: string) => void;
  addSensor: (sensor: Sensor) => Promise<boolean>;
  updateSensor: (id: string, patch: Partial<Sensor>) => Promise<boolean>;
  deleteSensor: (id: string) => Promise<boolean>;
  resetAllData: () => void;
  importAllData: (data: Partial<CarvoTrackStorageData>) => void;
  refreshFromDb: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = "carvotrack_data_v5";

function loadFromStorage(): CarvoTrackStorageData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // corrupted
  }
  return null;
}

function saveToStorage(data: CarvoTrackStorageData) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded or private mode
  }
}

// ─── Provider ─────────────────────────────────────────────────────
export function DataProvider({ children }: { children: ReactNode }) {
  const [furnaces, setFurnaces] = useState<Furnace[]>(SEED_FURNACES);
  const [lots, setLots] = useState<Lot[]>(SEED_LOTS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [history, setHistory] = useState<HistoryRecord[]>(SEED_HISTORY);
  const [sensors, setSensors] = useState<Sensor[]>(SEED_SENSORS);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingDb, setIsLoadingDb] = useState(true);

  const refreshFromDb = useCallback(async () => {
    try {
      setIsLoadingDb(true);
      const data = await loadInitialDataAction();
      if (data.furnaces) setFurnaces(data.furnaces);
      if (data.lots) setLots(data.lots);
      if (data.sensors) setSensors(data.sensors);
      if (data.orders) setOrders(data.orders);
    } catch (err) {
      console.error("Falha ao carregar dados do PostgreSQL:", err);
    } finally {
      setIsLoadingDb(false);
    }
  }, []);

  // 1. Hidratação rápida via storage local + Sincronização imediata com banco
  useEffect(() => {
    const stored = loadFromStorage();
    if (stored) {
      if (stored.furnaces) setFurnaces(stored.furnaces);
      if (stored.lots) setLots(stored.lots);
      if (stored.orders) setOrders(stored.orders);
      if (stored.history) setHistory(stored.history);
      if (stored.sensors) setSensors(stored.sensors);
    }
    setIsHydrated(true);

    // Carrega dados oficiais do banco de dados na nuvem
    refreshFromDb();
  }, [refreshFromDb]);

  // 2. Persistência de cache local
  useEffect(() => {
    if (isHydrated) {
      saveToStorage({ furnaces, lots, orders, history, sensors });
    }
  }, [furnaces, lots, orders, history, sensors, isHydrated]);

  // ── Furnace mutations (com PostgreSQL) ──
  const addFurnace = useCallback(async (furnace: Furnace) => {
    setFurnaces((prev) => [furnace, ...prev]);
    try {
      const res = await createFurnaceAction(furnace);
      if (res.success && res.furnace) {
        setFurnaces((prev) =>
          prev.map((f) => (f.id === furnace.id ? res.furnace! : f))
        );
        return true;
      }
      return false;
    } catch (err) {
      console.error("Erro ao salvar forno no banco:", err);
      return false;
    }
  }, []);

  const updateFurnace = useCallback(async (id: string, patch: Partial<Furnace>) => {
    setFurnaces((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    try {
      const res = await updateFurnaceAction(id, patch);
      return res.success;
    } catch (err) {
      console.error("Erro ao atualizar forno no banco:", err);
      return false;
    }
  }, []);

  const deleteFurnace = useCallback(async (id: string) => {
    setFurnaces((prev) => prev.filter((f) => f.id !== id));
    try {
      const res = await deleteFurnaceAction(id);
      return res.success;
    } catch (err) {
      console.error("Erro ao excluir forno do banco:", err);
      return false;
    }
  }, []);

  // ── Lot mutations (com PostgreSQL) ──
  const addLot = useCallback(async (lot: Lot) => {
    setLots((prev) => [lot, ...prev]);
    try {
      const res = await createLotAction(lot);
      if (res.success && res.lot) {
        setLots((prev) =>
          prev.map((l) => (l.id === lot.id ? res.lot! : l))
        );
        return true;
      }
      return false;
    } catch (err) {
      console.error("Erro ao salvar lote no banco:", err);
      return false;
    }
  }, []);

  const updateLot = useCallback(async (id: string, patch: Partial<Lot>) => {
    setLots((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    try {
      const res = await updateLotAction(id, patch);
      return res.success;
    } catch (err) {
      console.error("Erro ao atualizar lote no banco:", err);
      return false;
    }
  }, []);

  const deleteLot = useCallback(async (id: string) => {
    setLots((prev) => prev.filter((l) => l.id !== id));
    try {
      const res = await deleteLotAction(id);
      return res.success;
    } catch (err) {
      console.error("Erro ao excluir lote do banco:", err);
      return false;
    }
  }, []);

  // ── Sensor mutations (com PostgreSQL) ──
  const addSensor = useCallback(async (sensor: Sensor) => {
    setSensors((prev) => [sensor, ...prev]);
    try {
      const res = await createSensorAction(sensor);
      if (res.success && res.sensor) {
        setSensors((prev) =>
          prev.map((s) => (s.id === sensor.id ? res.sensor! : s))
        );
        return true;
      }
      return false;
    } catch (err) {
      console.error("Erro ao salvar sensor no banco:", err);
      return false;
    }
  }, []);

  const updateSensor = useCallback(async (id: string, patch: Partial<Sensor>) => {
    setSensors((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    try {
      const res = await updateSensorAction(id, patch);
      return res.success;
    } catch (err) {
      console.error("Erro ao atualizar sensor no banco:", err);
      return false;
    }
  }, []);

  const deleteSensor = useCallback(async (id: string) => {
    setSensors((prev) => prev.filter((s) => s.id !== id));
    try {
      const res = await deleteSensorAction(id);
      return res.success;
    } catch (err) {
      console.error("Erro ao excluir sensor do banco:", err);
      return false;
    }
  }, []);

  // ── Order mutations (com PostgreSQL) ──
  const addOrder = useCallback(async (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    try {
      const res = await createOrderAction(order);
      if (res.success && res.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? res.order! : o))
        );
        return true;
      }
      return false;
    } catch (err) {
      console.error("Erro ao salvar pedido no banco:", err);
      return false;
    }
  }, []);

  const updateOrder = useCallback(async (id: string, patch: Partial<Order>) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
    try {
      const res = await updateOrderAction(id, patch);
      return res.success;
    } catch (err) {
      console.error("Erro ao atualizar pedido no banco:", err);
      return false;
    }
  }, []);

  const deleteOrder = useCallback(async (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    try {
      const res = await deleteOrderAction(id);
      return res.success;
    } catch (err) {
      console.error("Erro ao excluir pedido do banco:", err);
      return false;
    }
  }, []);

  // ── History mutations ──
  const addHistory = useCallback((record: HistoryRecord) => {
    setHistory((prev) => [record, ...prev]);
  }, []);

  const deleteHistory = useCallback((id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  }, []);

  // ── Global reset / import ──
  const resetAllData = useCallback(() => {
    setFurnaces(SEED_FURNACES);
    setLots(SEED_LOTS);
    setOrders(SEED_ORDERS);
    setHistory(SEED_HISTORY);
    setSensors(SEED_SENSORS);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const importAllData = useCallback((data: Partial<CarvoTrackStorageData>) => {
    if (data.furnaces) setFurnaces(data.furnaces);
    if (data.lots) setLots(data.lots);
    if (data.orders) setOrders(data.orders);
    if (data.history) setHistory(data.history);
    if (data.sensors) setSensors(data.sensors);
  }, []);

  // ── Computed metrics ──
  const metrics = useMemo(() => {
    const activeFurnaces = furnaces.filter((f) =>
      ACTIVE_FURNACE_STATUSES.includes(f.status)
    ).length;
    const totalFurnaces = furnaces.length;
    const activeLots = lots.filter(
      (l) => l.status !== "completed" && l.status !== "cancelled"
    ).length;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const completedThisMonth = lots.filter(
      (l) =>
        l.status === "completed" &&
        l.completedAt &&
        new Date(l.completedAt) >= startOfMonth
    );
    const completedLotsThisMonth = completedThisMonth.length;
    const totalProductionKgThisMonth = completedThisMonth.reduce(
      (acc, l) => acc + (l.finalWeightKg ?? 0),
      0
    );
    const yieldsWithData = lots.filter((l) => l.yieldPercentage !== null);
    const avgYieldPercentage =
      yieldsWithData.length > 0
        ? yieldsWithData.reduce((acc, l) => acc + (l.yieldPercentage ?? 0), 0) /
          yieldsWithData.length
        : 0;
    const pendingOrders = orders.filter(
      (o) => o.status === "pending" || o.status === "approved"
    ).length;
    const co2ReducedKg = Math.round(estimateCo2AvoidedKg(totalProductionKgThisMonth));

    const activeSensors = sensors.filter((s) => s.status === "active").length;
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
        isHydrated,
        isLoadingDb,
        metrics,
        addFurnace,
        updateFurnace,
        deleteFurnace,
        addLot,
        updateLot,
        deleteLot,
        addOrder,
        updateOrder,
        deleteOrder,
        addHistory,
        deleteHistory,
        addSensor,
        updateSensor,
        deleteSensor,
        resetAllData,
        importAllData,
        refreshFromDb,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
