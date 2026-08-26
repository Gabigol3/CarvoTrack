// ─── Order Types ───────────────────────────────────────────────────
// Uma Encomenda representa um pedido de carvão de um cliente.

export type OrderStatus =
  | "pending"    // Aguardando aprovação
  | "approved"   // Aprovado, aguardando produção
  | "producing"  // Em produção
  | "ready"      // Pronto para despacho
  | "shipping"   // Em trânsito
  | "delivered"  // Entregue
  | "cancelled"; // Cancelado

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending:   "Pendente",
  approved:  "Aprovado",
  producing: "Produzindo",
  ready:     "Pronto",
  shipping:  "Em Trânsito",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, { bg: string; text: string; dot: string }> = {
  pending:   { bg: "bg-texto-secundario/10", text: "text-texto-secundario", dot: "bg-texto-secundario" },
  approved:  { bg: "bg-ambar/10",            text: "text-ambar",            dot: "bg-ambar" },
  producing: { bg: "bg-brasa/10",            text: "text-brasa",            dot: "bg-brasa" },
  ready:     { bg: "bg-verde-ambiental/15",  text: "text-verde-ambiental",  dot: "bg-verde-ambiental" },
  shipping:  { bg: "bg-blue-500/10",         text: "text-blue-400",         dot: "bg-blue-400" },
  delivered: { bg: "bg-verde-ambiental/10",  text: "text-verde-ambiental",  dot: "bg-verde-ambiental" },
  cancelled: { bg: "bg-red-500/10",          text: "text-red-400",          dot: "bg-red-400" },
};

export const CHARCOAL_TYPES = [
  "Carvão Vegetal Granel",
  "Carvão Vegetal Ensacado 5kg",
  "Carvão Vegetal Ensacado 15kg",
  "Carvão Siderúrgico",
  "Briquete de Carvão",
] as const;

export type CharcoalType = typeof CHARCOAL_TYPES[number];

export interface Order {
  id: string;
  code: string;
  clientName: string;
  clientContact: string;
  productType: string;
  weightKg: number;
  requestedAt: string;
  deliveryDeadline: string;
  status: OrderStatus;
  unitPrice: number;
  notes: string;
  createdAt: string;
}
