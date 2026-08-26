"use client";

import { useData } from "@/contexts/data-context";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export function ProductionComparisonChart() {
  const { furnaces } = useData();
  
  const comparisonData = furnaces.slice(0, 8).map((f, i) => {
    const baseTons = f.capacityKg / 1000;
    return {
      furnace: f.code,
      real: Math.round(baseTons * 0.32) + (i % 2 === 0 ? 2 : -1),
      target: Math.round(baseTons * 0.33)
    };
  });
  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1">
            Produção Comparativa por Forno
          </h3>
          <p className="text-sm font-medium text-texto">
            Volume Real (toneladas) vs Meta Projetada
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-texto-secundario">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-brasa" />
            <span>Produção Real</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-madeira-clara" />
            <span>Meta Prevista</span>
          </div>
        </div>
      </div>

      <div className="h-[240px] lg:h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242019" />
            <XAxis
              dataKey="furnace"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#918B82", fontSize: 11 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#918B82", fontSize: 11 }}
              tickFormatter={(val) => `${val}t`}
            />
            <Tooltip
              contentStyle={{ backgroundColor: "#1B1915", borderColor: "#30251C", color: "#E8E3D9", borderRadius: "8px" }}
              itemStyle={{ fontWeight: "bold" }}
              cursor={{ fill: "rgba(200, 107, 50, 0.05)" }}
              formatter={(value: unknown, name: unknown) => [
                `${Number(value)} t`,
                name === "real" ? "Produção Real" : "Meta Prevista"
              ]}
            />
            <Bar dataKey="real" fill="#C86B32" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="target" fill="#6B4930" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
