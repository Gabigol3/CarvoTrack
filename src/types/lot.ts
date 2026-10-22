// ─── Lot Types ────────────────────────────────────────────────────
// Um Lote representa uma carga de madeira associada a um ciclo de carbonização.

export type LotStatus =
  | "available"       // Disponível
  | "carbonization"   // Em Carbonização
  | "completed"       // Finalizado
  | "cancelled";      // Cancelado

export const LOT_STATUS_LABELS: Record<LotStatus, string> = {
  available:     "Disponível",
  carbonization: "Em Carbonização",
  completed:     "Finalizado",
  cancelled:     "Cancelado",
};

export const LOT_STATUS_COLORS: Record<LotStatus, { bg: string; text: string; dot: string }> = {
  available:     { bg: "bg-texto-secundario/10", text: "text-texto-secundario", dot: "bg-texto-secundario" },
  carbonization: { bg: "bg-brasa/10",            text: "text-brasa",            dot: "bg-brasa" },
  completed:     { bg: "bg-verde-ambiental/10",  text: "text-verde-ambiental",  dot: "bg-verde-ambiental" },
  cancelled:     { bg: "bg-red-500/10",          text: "text-red-400",          dot: "bg-red-400" },
};

export const WOOD_TYPES = [
  "Eucalipto Grandis",
  "Eucalipto Urograndis",
  "Eucalipto Saligna",
  "Eucalipto Camaldulensis",
  "Eucalipto Citriodora",
  "Pinus elliottii",
  "Eucalipto Cloeziana",
] as const;

export type WoodType = typeof WOOD_TYPES[number];

export interface Lot {
  id: string;
  code: string;
  furnaceId: string | null;
  furnaceName: string | null;
  woodType: string;
  woodOrigin: string;
  supplier: string;          // Fornecedor
  entryDate: string;         // Data de entrada
  volumeM3: number;          // Quantidade (m³)
  initialWeightKg: number;   // Peso
  moisture: number;          // Umidade (%)
  finalWeightKg: number | null;
  yieldPercentage: number | null;
  status: LotStatus;
  progressPercentage: number;
  startedAt: string | null;
  estimatedEndAt: string | null;
  completedAt: string | null;
  operatorName: string | null;
  notes: string;
  createdAt: string;

  // Florestal & Rastreabilidade (Plano 08)
  dofNumber?: string;           // Documento de Origem Florestal / IBAMA
  invoiceNumber?: string;       // Nota Fiscal de Entrada
  forestStand?: string;         // Talhão Florestal / Fazenda
  cuttingDate?: string;         // Data de corte / abate
  stereosVolume?: number;       // Volume em metros estéreos (st)
  stackingFactor?: number;      // Fator de empilhamento (padrão 0.68)
  dryWeightKg?: number;         // Peso de matéria-seca equivalente
  remainingWeightKg?: number;   // Saldo restante no pátio para fornos
}
