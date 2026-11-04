"use client";

import { memo, useMemo } from "react";
import { Layers, Clock, TrendingUp } from "lucide-react";
import { ACTIVE_FURNACE_STATUSES, useData } from "@/contexts/data-context";
import { useSystemSettings } from "@/lib/system-settings";
import { getPeriodRange, isWithinRange, type DashboardPeriod } from "@/lib/dashboard-period";
import { cn } from "@/lib/utils";

interface OperationalRibbonProps {
  period?: DashboardPeriod;
}

const MS_PER_HOUR = 3_600_000;

export const OperationalRibbon = memo(function OperationalRibbon({
  period = "mes",
}: OperationalRibbonProps) {
  const { furnaces, lots } = useData();
  const { productionConfig } = useSystemSettings();

  const range = useMemo(() => getPeriodRange(period), [period]);

  // ── KPI 1: Carga em operação (instantâneo, independe do período) ──
  const totalCapacityKg = furnaces.reduce((acc, f) => acc + f.capacityKg, 0);
  const activeCapacityKg = furnaces
    .filter((f) => ACTIVE_FURNACE_STATUSES.includes(f.status))
    .reduce((acc, f) => acc + f.capacityKg, 0);
  const capacityUsagePct =
    totalCapacityKg > 0 ? Math.round((activeCapacityKg / totalCapacityKg) * 100) : 0;

  // ── KPIs 2 e 3: lotes finalizados dentro do período selecionado ──
  const completedInRange = useMemo(
    () => lots.filter((l) => l.status === "completed" && isWithinRange(l.completedAt, range)),
    [lots, range]
  );

  const yields = completedInRange
    .map((l) => l.yieldPercentage)
    .filter((y): y is number => y !== null);
  const avgYield = yields.length > 0 ? yields.reduce((a, b) => a + b, 0) / yields.length : null;
  const yieldDelta = avgYield !== null ? avgYield - productionConfig.minYieldPct : null;

  const cycleHours = completedInRange
    .filter((l) => l.startedAt && l.completedAt)
    .map(
      (l) => (new Date(l.completedAt as string).getTime() - new Date(l.startedAt as string).getTime()) / MS_PER_HOUR
    )
    .filter((h) => h > 0);
  const avgCycleHours =
    cycleHours.length > 0 ? cycleHours.reduce((a, b) => a + b, 0) / cycleHours.length : null;

  let cycleStatus: { text: string; className: string } = {
    text: `sem ciclos ${range.shortLabel}`,
    className: "text-texto-secundario",
  };
  if (avgCycleHours !== null) {
    if (avgCycleHours > productionConfig.maxCycleHours) {
      cycleStatus = { text: "acima do máx. configurado", className: "text-red-400" };
    } else if (avgCycleHours < productionConfig.minCycleHours) {
      cycleStatus = { text: "abaixo do mín. configurado", className: "text-ambar" };
    } else {
      cycleStatus = { text: "dentro da faixa", className: "text-verde-ambiental" };
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      {/* KPI 1: Carga em Operação */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-brasa">
          <Layers className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Carga em Operação
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base lg:text-lg font-bold text-texto">
              {(activeCapacityKg / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} t
            </span>
            <span className="text-[11px] font-medium text-amber-500">
              {capacityUsagePct}% da capacidade
            </span>
          </div>
        </div>
      </div>

      {/* KPI 2: Rendimento Gravimétrico */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-verde-ambiental">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Rendimento Médio · {range.label}
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
            <span className="text-base lg:text-lg font-bold text-texto">
              {avgYield !== null ? `${avgYield.toFixed(1)}%` : "—"}
            </span>
            <span
              className={cn(
                "text-[11px] font-medium",
                yieldDelta === null
                  ? "text-texto-secundario"
                  : yieldDelta >= 0
                    ? "text-verde-ambiental"
                    : "text-red-400"
              )}
            >
              {yieldDelta === null
                ? `sem lotes finalizados ${range.shortLabel}`
                : `${yieldDelta >= 0 ? "+" : ""}${yieldDelta.toFixed(1)} p.p. vs meta mín. (${productionConfig.minYieldPct}%)`}
            </span>
          </div>
        </div>
      </div>

      {/* KPI 3: Ciclo Médio */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-sky-400">
          <Clock className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Ciclo Médio Fornada · {range.label}
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
            <span className="text-base lg:text-lg font-bold text-texto">
              {avgCycleHours !== null
                ? `${(avgCycleHours / 24).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} dias`
                : "—"}
            </span>
            <span className={cn("text-[11px] font-medium", cycleStatus.className)}>
              {cycleStatus.text}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});
