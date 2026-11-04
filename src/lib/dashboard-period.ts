// ─── Períodos Globais do Dashboard ───────────────────────────────────
// Lógica pura (sem React) para o seletor de período do Centro de Operações.

export type DashboardPeriod = "hoje" | "7dias" | "mes" | "ano";

export const DASHBOARD_PERIOD_OPTIONS: { id: DashboardPeriod; label: string }[] = [
  { id: "hoje", label: "Hoje" },
  { id: "7dias", label: "7 Dias" },
  { id: "mes", label: "Mês Vigente" },
  { id: "ano", label: "Ano Fiscal" },
];

export interface PeriodRange {
  start: Date;
  end: Date;
  /** Rótulo curto para subtítulos de KPIs (ex.: "no mês"). */
  shortLabel: string;
  /** Rótulo completo (ex.: "Mês vigente"). */
  label: string;
}

export function getPeriodRange(period: DashboardPeriod, now: Date = new Date()): PeriodRange {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  switch (period) {
    case "hoje":
      return { start: startOfToday, end, shortLabel: "hoje", label: "Hoje" };
    case "7dias": {
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - 6);
      return { start, end, shortLabel: "em 7 dias", label: "Últimos 7 dias" };
    }
    case "ano":
      // Ano fiscal brasileiro = ano civil (1º de janeiro a 31 de dezembro).
      return {
        start: new Date(now.getFullYear(), 0, 1),
        end,
        shortLabel: `em ${now.getFullYear()}`,
        label: `Ano fiscal ${now.getFullYear()}`,
      };
    case "mes":
    default:
      return {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end,
        shortLabel: "no mês",
        label: "Mês vigente",
      };
  }
}

export function isWithinRange(iso: string | null | undefined, range: PeriodRange): boolean {
  if (!iso) return false;
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return false;
  return time >= range.start.getTime() && time <= range.end.getTime();
}
