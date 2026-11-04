"use client";

import { memo, useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useData } from "@/contexts/data-context";
import { cn } from "@/lib/utils";

const WINDOW_OPTIONS = [7, 14, 30] as const;
type WindowDays = (typeof WINDOW_OPTIONS)[number];

export const ProductionChart = memo(function ProductionChart() {
  const { lots } = useData();
  const [windowDays, setWindowDays] = useState<WindowDays>(7);

  // Produção de carvão (t) por dia, a partir dos lotes finalizados na janela escolhida.
  const data = useMemo(() => {
    const now = new Date();
    const days = Array.from({ length: windowDays }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (windowDays - 1 - i));
      return d;
    });

    return days.map((day) => {
      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const valueKg = lots
        .filter((l) => {
          if (l.status !== "completed" || !l.completedAt) return false;
          const completed = new Date(l.completedAt);
          return completed >= dayStart && completed <= dayEnd;
        })
        .reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0);

      return {
        date: day.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", ""),
        value: valueKg / 1000,
      };
    });
  }, [lots, windowDays]);

  const total = data.reduce((acc, d) => acc + d.value, 0);
  const totalFormatted = total.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const hasData = total > 0;

  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 col-span-1 lg:col-span-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1">
            Produção ao longo do tempo
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-texto">{totalFormatted} t</span>
            <span className="text-xs text-texto-secundario">Últimos {windowDays} dias</span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Janela do gráfico de produção"
          className="flex items-center p-1 bg-superficie-elevada border border-madeira/50 rounded-xl gap-1 self-start sm:self-auto"
        >
          {WINDOW_OPTIONS.map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setWindowDays(days)}
              aria-pressed={windowDays === days}
              className={cn(
                "px-2.5 py-1 text-xs rounded-lg font-medium transition-all",
                windowDays === days
                  ? "bg-superficie text-brasa border border-brasa/40 font-bold shadow-sm"
                  : "text-texto-secundario hover:text-texto"
              )}
            >
              {days} dias
            </button>
          ))}
        </div>
      </div>

      <div className="h-[210px] lg:h-[240px] w-full mt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C86B32" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#C86B32" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242019" />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#918B82", fontSize: 11 }}
              dy={10}
              minTickGap={windowDays > 7 ? 24 : 8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#918B82", fontSize: 11 }}
              tickFormatter={(v) => (v === 0 ? "0" : `${v}t`)}
            />
            <Tooltip
              contentStyle={{ backgroundColor: "#1B1915", borderColor: "#30251C", color: "#E8E3D9", borderRadius: "8px" }}
              itemStyle={{ color: "#D99A45", fontWeight: "bold" }}
              cursor={{ stroke: "#30251C", strokeWidth: 1, strokeDasharray: "4 4" }}
              formatter={(value: unknown) => [
                `${Number(value).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t`,
                "Produção",
              ]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#C86B32"
              strokeWidth={2.5}
              dot={windowDays <= 14 ? { r: 3.5, fill: "#C86B32", stroke: "#1B1915", strokeWidth: 2 } : false}
              activeDot={{ r: 5.5, fill: "#D99A45", stroke: "#E8E3D9", strokeWidth: 2 }}
              fillOpacity={1}
              fill="url(#colorProd)"
              animationDuration={800}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {!hasData && (
        <p className="text-center text-xs text-texto-secundario mt-2">
          Nenhum lote finalizado nos últimos {windowDays} dias. Finalize um lote para ver o gráfico.
        </p>
      )}
    </div>
  );
});
