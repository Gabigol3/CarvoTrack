export interface HistoryRecord {
  id: string;
  furnaceId: string;
  furnaceName: string;
  lotId: string;
  lotCode: string;
  startedAt: string;
  completedAt: string;
  totalTimeHours: number;
  operatorName: string | null;
  notes: string;
  result: "success" | "warning" | "error";
  createdAt: string;
}
