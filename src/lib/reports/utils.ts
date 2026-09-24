import type { ReportPeriod } from "./types";

export function getPeriodFilterDate(period: ReportPeriod): Date | null {
  const now = new Date();
  switch (period) {
    case "today": {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return d;
    }
    case "week": {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "month": {
      return new Date(now.getFullYear(), now.getMonth(), 1);
    }
    case "quarter": {
      const d = new Date();
      d.setDate(d.getDate() - 90);
      return d;
    }
    case "year": {
      return new Date(now.getFullYear(), 0, 1);
    }
    case "all":
    default:
      return null;
  }
}

export function getPeriodLabel(period: ReportPeriod): string {
  switch (period) {
    case "today":
      return "Hoje";
    case "week":
      return "Últimos 7 Dias";
    case "month":
      return "Este Mês";
    case "quarter":
      return "Último Trimestre";
    case "year":
      return "Ano de 2026";
    case "all":
    default:
      return "Todos os Registros";
  }
}

export function formatKgToTons(kg: number | null | undefined): string {
  if (kg === null || kg === undefined || isNaN(kg)) return "0,00 t";
  return `${(kg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} t`;
}

export function formatPercent(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "0,0%";
  return `${val.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

export function formatNumber(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "0";
  return val.toLocaleString("pt-BR");
}

export function formatCurrency(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "R$ 0,00";
  return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(input: string | Date | null | undefined): string {
  if (!input) return "-";
  try {
    const d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) return String(input);
    return d.toLocaleDateString("pt-BR");
  } catch {
    return String(input);
  }
}

export function formatDateTime(input: string | Date | null | undefined): string {
  if (!input) return "-";
  try {
    const d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) return String(input);
    return d.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(input);
  }
}
