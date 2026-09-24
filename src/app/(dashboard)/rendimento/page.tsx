"use client";

import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { MetricCard } from "@/components/shared/metric-card";
import { Percent, TrendingUp, BarChart3, Scale, FileText, FileSpreadsheet } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { generateReport } from "@/lib/reports";
import { showToast } from "@/lib/toast";

export default function RendimentoPage() {
  const dataContext = useData();
  const { lots } = dataContext;

  // Dados reais dos lotes
  const completedLots = lots.filter((l) => l.status === "completed" && l.finalWeightKg !== null);
  
  const totalWoodKg = completedLots.reduce((acc, l) => acc + (l.initialWeightKg ?? 0), 0);
  const totalCharcoalKg = completedLots.reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0);
  
  const totalCharcoalTons = (totalCharcoalKg / 1000).toFixed(1);
  const totalWoodTons = (totalWoodKg / 1000).toFixed(1);

  const globalYield = totalWoodKg > 0 ? ((totalCharcoalKg / totalWoodKg) * 100).toFixed(1) : "0.0";

  const handleExport = (format: "PDF" | "CSV") => {
    try {
      generateReport("rep-1", format, dataContext, "month");
      showToast(`Relatório de Rendimento exportado em ${format} com sucesso!`, "success");
    } catch {
      showToast("Erro ao exportar relatório de rendimento.", "error");
    }
  };

  // Gerar dados para o gráfico baseado em lotes recentes
  const chartData = completedLots.slice(-6).map((lot) => ({
    name: lot.code.split("-")[2] || lot.code,
    rendimento: lot.yieldPercentage || 0,
    toneladas: ((lot.finalWeightKg || 0) / 1000).toFixed(1),
  }));

  // Fallback se não houver lotes concluídos suficientes
  const displayChartData = chartData.length > 0 ? chartData : [
    { name: "L1", rendimento: 0, toneladas: "0.0" },
    { name: "L2", rendimento: 0, toneladas: "0.0" },
  ];

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Rendimento de Carvão"
          description="Acompanhamento detalhado da conversão de lenha em carvão vegetal (em toneladas)."
        />
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport("PDF")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brasa text-carvao-profundo font-bold text-xs hover:bg-brasa/90 transition-all shadow-md cursor-pointer"
          >
            <FileText className="w-4 h-4 fill-current" />
            Exportar PDF
          </button>
          <button
            onClick={() => handleExport("CSV")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie hover:bg-superficie-elevada border border-madeira/50 text-texto font-semibold text-xs transition-all shadow-sm cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-verde-ambiental" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <MetricCard
          title="Carvão Produzido"
          value={`${totalCharcoalTons} t`}
          change="Acumulado Histórico"
          changeType="positive"
          icon={BarChart3}
        />
        <MetricCard
          title="Lenha Consumida"
          value={`${totalWoodTons} t`}
          change="Madeira enfornada"
          changeType="neutral"
          icon={Scale}
        />
        <MetricCard
          title="Rendimento Global"
          value={`${globalYield}%`}
          change="Média de conversão"
          changeType={parseFloat(globalYield) > 30 ? "positive" : "negative"}
          icon={Percent}
        />
        <MetricCard
          title="Lotes Finalizados"
          value={completedLots.length.toString()}
          change="Base de cálculo"
          changeType="neutral"
          icon={TrendingUp}
        />
      </div>

      {/* Gráfico de Tendência */}
      <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-texto">Evolução do Rendimento</h3>
            <p className="text-sm text-texto-secundario">Desempenho dos últimos lotes processados</p>
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#C86B32" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#C86B32" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#5E4E40" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#5E4E40" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1B1915", borderColor: "#30251C", borderRadius: "12px", color: "#E8E3D9" }}
                itemStyle={{ color: "#C86B32" }}
                cursor={{ stroke: "#30251C", strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="rendimento"
                name="Rendimento (%)"
                stroke="#C86B32"
                strokeWidth={3}
                fill="url(#colorYield)"
                dot={{ r: 4, fill: "#C86B32", stroke: "#1B1915", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: "#C86B32", stroke: "#E8E3D9", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
