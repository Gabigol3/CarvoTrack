// ─── Furnace Types ────────────────────────────────────────────────

export type FurnaceOperationalStatus =
  | "available"
  | "loading"
  | "drying"
  | "carbonization"
  | "producing"
  | "cooling"
  | "finished"
  | "maintenance"
  | "alert"
  | "disabled";

export const FURNACE_STATUS_LABELS: Record<FurnaceOperationalStatus, string> = {
  available: "Livre",
  loading: "Carregando",
  drying: "Secagem",
  carbonization: "Carbonização",
  producing: "Produzindo",
  cooling: "Resfriamento",
  finished: "Finalizado",
  maintenance: "Manutenção",
  alert: "Alerta",
  disabled: "Desativado",
};

export const FURNACE_STATUS_COLORS: Record<FurnaceOperationalStatus, { bg: string; text: string; dot: string }> = {
  available:    { bg: "bg-verde-ambiental/10", text: "text-verde-ambiental", dot: "bg-verde-ambiental" },
  loading:      { bg: "bg-amber-500/10",       text: "text-amber-500",       dot: "bg-amber-500" },
  drying:       { bg: "bg-orange-500/10",      text: "text-orange-500",      dot: "bg-orange-500" },
  carbonization:{ bg: "bg-brasa/10",           text: "text-brasa",           dot: "bg-brasa" },
  producing:    { bg: "bg-brasa/10",           text: "text-brasa",           dot: "bg-brasa" },
  cooling:      { bg: "bg-blue-300/10",        text: "text-blue-300",        dot: "bg-blue-300" },
  finished:     { bg: "bg-blue-500/10",        text: "text-blue-400",        dot: "bg-blue-400" },
  maintenance:  { bg: "bg-ambar/10",           text: "text-ambar",           dot: "bg-ambar" },
  alert:        { bg: "bg-red-500/10",         text: "text-red-500",         dot: "bg-red-500" },
  disabled:     { bg: "bg-texto-secundario/10", text: "text-texto-secundario", dot: "bg-texto-secundario" },
};

export interface Furnace {
  id: string;
  name: string;
  code: string;
  unitId: string;
  unitName: string;
  location: string;
  capacityKg: number;
  model: string;            // Novo campo: Modelo
  type: string;             // Novo campo: Tipo
  status: FurnaceOperationalStatus;
  currentTemperature: number | null;
  targetTemperature: number | null;
  maxTemperature?: number | null;
  currentBatchCode: string | null;
  currentLotId: string | null;
  progressPercentage: number;
  currentStage: string | null;
  operationStartedAt: string | null;
  estimatedCompletionAt: string | null;
  operatorName: string | null;
  sensorIds: string[]; // Novo campo: Vínculo de sensores (1 ou N)
  sensorOnline: boolean;
  lastSensorUpdate: string | null;
  totalBatches: number;
  createdAt: string;
}

export interface FurnaceEvent {
  id: string;
  furnaceId: string;
  title: string;
  description?: string;
  timestamp: string;
  type: "info" | "warning" | "success" | "error";
}

export interface TemperatureReading {
  time: string;
  temperature: number;
}

/** Situação de vistoria refratária de um forno, derivada de eventos de manutenção e ciclos de produção. */
export interface FurnaceMaintenanceStatus {
  furnaceId: string;
  /** Data da última manutenção registrada; null se nunca houve. */
  lastMaintenanceAt: string | null;
  /** Fornadas iniciadas após a última manutenção (ou todas, se nunca houve manutenção). */
  batchesSinceMaintenance: number;
}
