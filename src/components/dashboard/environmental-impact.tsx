"use client";

import { memo, useMemo } from "react";
import { MetricCard } from "@/components/shared/metric-card";
import { useData } from "@/contexts/data-context";
import { Area, AreaChart, ResponsiveContainer, Tooltip } from "recharts";
import { Trees } from "lucide-react";
import { estimateCo2AvoidedKg } from "@/lib/carbon";
import { getPeriodRange, isWithinRange, type DashboardPeriod } from "@/lib/dashboard-period";

interface EnvironmentalImpactProps {
  period?: DashboardPeriod;
}

export const EnvironmentalImpact = memo(function EnvironmentalImpact({
  period = "mes",
}: EnvironmentalImpactProps) {
  const { lots } = useData();

  const range = useMemo(() => getPeriodRange(period), [period]);
  const co2PeriodKg = lots
    .filter((l) => l.status === "completed" && isWithinRange(l.completedAt, range))
    .reduce((acc, l) => acc + estimateCo2AvoidedKg(l.finalWeightKg ?? 0), 0);
  const co2Toneladas = co2PeriodKg / 1000;
  const co2Formatted = co2Toneladas.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 1 });

  // CO₂ por mês (últimos 4 meses)
  const now = new Date();
  const monthData = Array.from({ length: 4 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (3 - i), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - (3 - i) + 1, 0, 23, 59, 59);
    const label = month.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");

    const completedInMonth = lots.filter((l) => {
      if (l.status !== "completed" || !l.completedAt || !l.finalWeightKg) return false;
      const d = new Date(l.completedAt);
      return d >= month && d <= monthEnd;
    });

    const co2Kg = completedInMonth.reduce((acc, l) => acc + estimateCo2AvoidedKg(l.finalWeightKg ?? 0), 0);
    return { name: label, value: Math.round(co2Kg / 1000) };
  });

  // Fallback bonito quando não há dados
  const hasData = monthData.some((m) => m.value > 0);
  const chartData = hasData ? monthData : [
    { name: "M-3", value: 0 },
    { name: "M-2", value: 0 },
    { name: "M-1", value: 0 },
    { name: "Atual", value: 0 },
  ];

  return (
    <MetricCard
      title="CO₂ Reduzido Estimado"
      value={`${co2Formatted} t`}
      change={co2PeriodKg > 0 ? "estimativa no período" : "Sem lotes finalizados no período"}
      changeType="positive"
      action={
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-superficie-elevada border border-madeira/50 text-xs font-medium text-texto-secundario">
          {range.label}
        </span>
      }
    >
      <div className="relative h-[110px] w-full mt-2 overflow-hidden rounded-xl">
        <div className="absolute right-0 bottom-0 w-32 h-32 opacity-[0.07] pointer-events-none translate-x-4 translate-y-4">
          <Trees className="w-full h-full text-verde-ambiental drop-shadow-xl" strokeWidth={1} />
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#849B62" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#849B62" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Tooltip
              contentStyle={{ backgroundColor: "#1B1915", borderColor: "#30251C", color: "#E8E3D9", borderRadius: "8px" }}
              itemStyle={{ color: "#849B62" }}
              cursor={{ stroke: "#30251C", strokeWidth: 1, strokeDasharray: "3 3" }}
              formatter={(value: unknown) => [`${Number(value).toLocaleString("pt-BR")} t`, "CO₂ Reduzido"]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#849B62"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#849B62", stroke: "#1B1915", strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: "#849B62", stroke: "#E8E3D9", strokeWidth: 2 }}
              fillOpacity={1}
              fill="url(#colorCo2)"
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </MetricCard>
  );
});
