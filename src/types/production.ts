export type ProductionStatus = "completed" | "in_progress" | "cooling" | "drying" | "cancelled";

export interface ProductionRecord {
  id: string;
  batchCode: string;
  furnaceId: string;
  furnaceName: string;
  woodType: string;
  initialWeightKg: number;
  finalWeightKg: number;
  yieldPercentage: number;
  durationHours: number;
  avgTemperatureCelsius: number;
  operatorName: string;
  startDate: string;
  endDate: string;
  status: ProductionStatus;
  unitId: string;
}

export interface ProductionFilterState {
  unitId: string;
  period: "today" | "7d" | "30d" | "month" | "year";
  furnaceId: string;
  search: string;
  status: string;
}
