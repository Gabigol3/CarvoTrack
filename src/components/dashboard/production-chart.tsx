"use client";

import { useData } from "@/contexts/data-context";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { ChevronDown } from "lucide-react";

export function ProductionChart() {
  const { lots } = useData();

  // Agrupar lotes finalizados por dia (últimos 7 dias)
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const data = days.map((day) => {
    const label = day.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const completedOnDay = lots.filter((l) => {
      if (l.status !== "completed" || !l.completedAt) return false;
      const completedDate = new Date(l.completedAt);
      return completedDate >= dayStart && completedDate <= dayEnd;
    });

    const valueTon = completedOnDay.reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0) / 1000;
    return { date: label, value: valueTon };
  });

  const total = data.reduce((acc, d) => acc + d.value, 0);
  const totalFormatted = total.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  // Se não há produção recente, mostra placeholder com shape bonito
  const hasData = total > 0;
  const chartData = hasData ? data : days.map((day, i) => ({
    date: day.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", ""),
    value: [0, 0, 0, 0, 0, 0, 0][i],
  }));

  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 col-span-1 lg:col-span-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1">
            Produção ao longo do tempo
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-texto">{totalFormatted} t</span>
            <span className="text-xs text-texto-secundario">Últimos 7 dias</span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-superficie-elevada border border-madeira/50 cursor-pointer text-xs font-medium text-texto-secundario hover:text-texto transition-colors">
          <span>Últimos 7 dias</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </div>
      </div>

      <div className="h-[210px] lg:h-[240px] w-full mt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              dot={{ r: 3.5, fill: "#C86B32", stroke: "#1B1915", strokeWidth: 2 }}
              activeDot={{ r: 5.5, fill: "#D99A45", stroke: "#E8E3D9", strokeWidth: 2 }}
              fillOpacity={1}
              fill="url(#colorProd)"
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {!hasData && (
        <p className="text-center text-xs text-texto-secundario mt-2">
          Nenhum lote finalizado nos últimos 7 dias. Finalize um lote para ver o gráfico.
        </p>
      )}
    </div>
  );
}
