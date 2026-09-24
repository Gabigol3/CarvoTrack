import type { Furnace } from "@/types/furnace";
import type { Lot } from "@/types/lot";
import type { Order } from "@/types/order";
import type { HistoryRecord } from "@/types/history";
import type { Sensor } from "@/types/sensor";

export type ReportPeriod = "today" | "week" | "month" | "quarter" | "year" | "all";

export type ReportFormat = "PDF" | "XLSX" | "CSV";

export type ReportId = "rep-1" | "rep-2" | "rep-3" | "rep-4" | "rep-5";

export interface ReportTemplate {
  id: ReportId;
  title: string;
  subtitle: string;
  description: string;
  frequency: string;
  category: string;
}

export interface StockProductData {
  id: string;
  name: string;
  category: string;
  currentStockKg: number;
  minStockKg: number;
  maxCapacityKg: number;
  location: string;
  averageUnitPrice: number;
  moisturePercentage: number;
}

export interface TransportTripData {
  id: string;
  code: string;
  plate: string;
  driver: string;
  cargoType: string;
  weightTons: number;
  origin: string;
  destination: string;
  status: string;
  eta: string;
}

export interface ReportContextData {
  furnaces: Furnace[];
  lots: Lot[];
  orders: Order[];
  history: HistoryRecord[];
  sensors: Sensor[];
  stockProducts?: StockProductData[];
  fleetTrips?: TransportTripData[];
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
}

export interface GeneratedReportItem {
  id: string;
  templateId: ReportId;
  name: string;
  title: string;
  category: string;
  period: string;
  format: ReportFormat;
  generatedAt: string;
  fileSize: string;
  blobUrl?: string;
  rawContent?: string | Blob;
}

export interface ReportKPI {
  label: string;
  value: string;
  subtext?: string;
}

export interface ReportFilterOptions {
  period: ReportPeriod;
  startDate?: Date;
  endDate?: Date;
  unitId?: string;
  furnaceId?: string;
  lotId?: string;
  woodType?: string;
  operatorName?: string;
  status?: string;
}
