"use client";

// ─── Central de Configurações do Sistema CarvoTrack ───────────────────
// Fornece leitura e sincronização reativa de parâmetros definidos pela gerência/administração:
// - Tipos e espécies de madeira cadastradas
// - Fornecedores de biomassa e insumos
// - Parâmetros operacionais de fornos
// - Metas de produção e dados gerais da empresa

import { useState, useEffect, useCallback } from "react";
import type { WoodSpecies } from "@/components/configuracoes/madeira-tab";
import type { Supplier } from "@/components/configuracoes/fornecedores-tab";

// ─── Storage Keys ──────────────────────────────────────────────────
export const STORAGE_KEYS = {
  WOODS: "carvotrack_woods_list_v1",
  SUPPLIERS: "carvotrack_suppliers_list_v1",
  FURNACE_PARAMS: "carvotrack_furnace_params",
  GENERAL: "carvotrack_general_settings_v1",
  // Mesma chave gravada pela aba "Produção" das Configurações (producao-tab.tsx).
  TARGETS: "carvotrack_production_kpis_v1",
} as const;

// ─── Default Configurations ────────────────────────────────────────
export const DEFAULT_WOOD_SPECIES: WoodSpecies[] = [
  {
    id: "wood_1",
    name: "Eucalipto Grandis",
    species: "Eucalyptus grandis",
    density: "0.58 g/cm³",
    moisture: "20%",
    status: "ativo",
  },
  {
    id: "wood_2",
    name: "Eucalipto Urograndis (Clone)",
    species: "E. grandis x E. urophylla",
    density: "0.65 g/cm³",
    moisture: "18%",
    status: "ativo",
  },
  {
    id: "wood_3",
    name: "Eucalipto Camaldulensis",
    species: "Eucalyptus camaldulensis",
    density: "0.62 g/cm³",
    moisture: "22%",
    status: "ativo",
  },
  {
    id: "wood_4",
    name: "Eucalipto Saligna",
    species: "Eucalyptus saligna",
    density: "0.60 g/cm³",
    moisture: "19%",
    status: "ativo",
  },
  {
    id: "wood_5",
    name: "Eucalipto Citriodora",
    species: "Corymbia citriodora",
    density: "0.72 g/cm³",
    moisture: "17%",
    status: "ativo",
  },
  {
    id: "wood_6",
    name: "Pinus elliottii",
    species: "Pinus elliottii",
    density: "0.48 g/cm³",
    moisture: "24%",
    status: "ativo",
  },
  {
    id: "wood_7",
    name: "Eucalipto Cloeziana",
    species: "Eucalyptus cloeziana",
    density: "0.75 g/cm³",
    moisture: "16%",
    status: "ativo",
  },
];

export const DEFAULT_SUPPLIERS: Supplier[] = [
  {
    id: "sup_1",
    name: "Florestas do Cerrado Ltda",
    cnpj: "18.293.001/0001-44",
    contact: "(38) 9988-1122",
    city: "Curvelo / MG",
    status: "ativo",
  },
  {
    id: "sup_2",
    name: "Madeireira Rio Doce S/A",
    cnpj: "22.109.840/0002-19",
    contact: "(31) 9876-5432",
    city: "Governador Valadares / MG",
    status: "ativo",
  },
  {
    id: "sup_3",
    name: "Silvicultura Planalto Verde",
    cnpj: "09.432.110/0001-88",
    contact: "(37) 9912-3344",
    city: "Bom Despacho / MG",
    status: "ativo",
  },
];

export interface FurnaceSystemConfig {
  idealTemp: number;
  maxTemp: number;
  coolingEndTemp: number;
  dryingHours: number;
  carbonizationHours: number;
  coolingHours: number;
  defaultCapacityKg: number;
  preventiveMaintenanceInterval: number;
  preventiveAlertAdvance: number;
}

export const DEFAULT_FURNACE_CONFIG: FurnaceSystemConfig = {
  idealTemp: 450,
  maxTemp: 550,
  coolingEndTemp: 60,
  dryingHours: 24,
  carbonizationHours: 72,
  coolingHours: 120,
  defaultCapacityKg: 45000,
  preventiveMaintenanceInterval: 50,
  preventiveAlertAdvance: 5,
};

export interface ProductionSystemConfig {
  dailyTargetKg: number;
  weeklyTargetKg: number;
  monthlyTargetKg: number;
  minYieldPct: number;
  maxCycleHours: number;
  minCycleHours: number;
}

export const DEFAULT_PRODUCTION_CONFIG: ProductionSystemConfig = {
  dailyTargetKg: 25000,
  weeklyTargetKg: 175000,
  monthlyTargetKg: 700000,
  minYieldPct: 30.0,
  maxCycleHours: 240,
  minCycleHours: 168,
};

export interface GeneralSystemSettings {
  companyName: string;
  cnpj: string;
  technicalLead: string;
  cityUf: string;
  phone: string;
  email: string;
  unitMeasure: string;
  timezone: string;
  theme: string;
}

export const DEFAULT_GENERAL_SETTINGS: GeneralSystemSettings = {
  companyName: "Carvoaria Irmãos Silva",
  cnpj: "12.345.678/0001-99",
  technicalLead: "Carlos Roberto",
  cityUf: "Curvelo / MG",
  phone: "(38) 99999-1234",
  email: "contato@carvoaria.com.br",
  unitMeasure: "Quilogramas (kg)",
  timezone: "Brasília (BRT/BRST)",
  theme: "Modo Escuro (Carvão)",
};

// ─── Direct Helper Functions ───────────────────────────────────────
export function getStoredWoodSpecies(): WoodSpecies[] {
  if (typeof window === "undefined") return DEFAULT_WOOD_SPECIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WOODS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return DEFAULT_WOOD_SPECIES;
}

export function getActiveWoodTypes(): string[] {
  const all = getStoredWoodSpecies();
  const active = all.filter((w) => w.status === "ativo").map((w) => w.name);
  return active.length > 0 ? active : DEFAULT_WOOD_SPECIES.map((w) => w.name);
}

export function getStoredSuppliers(): Supplier[] {
  if (typeof window === "undefined") return DEFAULT_SUPPLIERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return DEFAULT_SUPPLIERS;
}

export function getActiveSupplierNames(): string[] {
  const all = getStoredSuppliers();
  const active = all.filter((s) => s.status === "ativo").map((s) => s.name);
  return active.length > 0 ? active : DEFAULT_SUPPLIERS.map((s) => s.name);
}

export function getStoredFurnaceConfig(): FurnaceSystemConfig {
  if (typeof window === "undefined") return DEFAULT_FURNACE_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FURNACE_PARAMS);
    if (raw) return { ...DEFAULT_FURNACE_CONFIG, ...JSON.parse(raw) };
  } catch {
    // fallback
  }
  return DEFAULT_FURNACE_CONFIG;
}

export function getStoredProductionConfig(): ProductionSystemConfig {
  if (typeof window === "undefined") return DEFAULT_PRODUCTION_CONFIG;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TARGETS);
    if (raw) return { ...DEFAULT_PRODUCTION_CONFIG, ...JSON.parse(raw) };
  } catch {
    // fallback
  }
  return DEFAULT_PRODUCTION_CONFIG;
}

export function getStoredGeneralSettings(): GeneralSystemSettings {
  if (typeof window === "undefined") return DEFAULT_GENERAL_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GENERAL);
    if (raw) return { ...DEFAULT_GENERAL_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // fallback
  }
  return DEFAULT_GENERAL_SETTINGS;
}

// ─── Reactive Hook for React Components ───────────────────────────
export function useSystemSettings() {
  const [woods, setWoods] = useState<WoodSpecies[]>(DEFAULT_WOOD_SPECIES);
  const [suppliers, setSuppliers] = useState<Supplier[]>(DEFAULT_SUPPLIERS);
  const [furnaceConfig, setFurnaceConfig] = useState<FurnaceSystemConfig>(DEFAULT_FURNACE_CONFIG);
  const [generalSettings, setGeneralSettings] = useState<GeneralSystemSettings>(DEFAULT_GENERAL_SETTINGS);
  const [productionConfig, setProductionConfig] = useState<ProductionSystemConfig>(DEFAULT_PRODUCTION_CONFIG);

  const loadAll = useCallback(() => {
    setWoods(getStoredWoodSpecies());
    setSuppliers(getStoredSuppliers());
    setFurnaceConfig(getStoredFurnaceConfig());
    setGeneralSettings(getStoredGeneralSettings());
    setProductionConfig(getStoredProductionConfig());
  }, []);

  useEffect(() => {
    loadAll();

    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key === STORAGE_KEYS.WOODS ||
        e.key === STORAGE_KEYS.SUPPLIERS ||
        e.key === STORAGE_KEYS.FURNACE_PARAMS ||
        e.key === STORAGE_KEYS.GENERAL ||
        e.key === STORAGE_KEYS.TARGETS ||
        e.key === "carvotrack_settings_updated"
      ) {
        loadAll();
      }
    };

    const handleCustomEvent = () => {
      loadAll();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("carvotrack_settings_updated", handleCustomEvent);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("carvotrack_settings_updated", handleCustomEvent);
    };
  }, [loadAll]);

  const activeWoodTypes = woods.filter((w) => w.status === "ativo").map((w) => w.name);
  const activeSupplierNames = suppliers.filter((s) => s.status === "ativo").map((s) => s.name);

  return {
    woods,
    activeWoodTypes: activeWoodTypes.length > 0 ? activeWoodTypes : DEFAULT_WOOD_SPECIES.map((w) => w.name),
    suppliers,
    activeSupplierNames: activeSupplierNames.length > 0 ? activeSupplierNames : DEFAULT_SUPPLIERS.map((s) => s.name),
    furnaceConfig,
    generalSettings,
    productionConfig,
    refreshSettings: loadAll,
  };
}

// Helper to notify other components in the same window
export function notifySettingsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("carvotrack_settings_updated"));
  }
}
