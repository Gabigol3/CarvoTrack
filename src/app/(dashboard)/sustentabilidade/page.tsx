"use client";

import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { useData } from "@/contexts/data-context";
import { generateReport } from "@/lib/reports";
import {
  Leaf,
  Trees,
  ShieldCheck,
  Award,
  Flame,
  FileText,
  FileSpreadsheet,
  FileCheck2,
  Droplets,
  Globe,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { showToast } from "@/lib/toast";

interface EmissionsDataPoint {
  month: string;
  evitado: number;
  gerado: number;
}

interface OriginDataPoint {
  name: string;
  percent: number;
  cert: string;
}

export default function SustentabilidadePage() {
  const dataContext = useData();
  const { metrics, lots } = dataContext;

  const totalCo2Toneladas = metrics.co2ReducedKg / 1000;
  const totalCo2Formatted = totalCo2Toneladas.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const arvoresSalvas = Math.round(totalCo2Toneladas * 6.5);
  const creditosValorReais = Math.round(totalCo2Toneladas * 85); // R$ 85 por crédito de carbono

  // Origens 100% derivadas dos lotes reais cadastrados
  const originsData: OriginDataPoint[] = lots.length > 0
    ? (() => {
        const map = new Map<string, number>();
        let total = 0;
        lots.forEach((l) => {
          const label = `${l.supplier || "Origem Florestal"} (${l.woodType || "Eucalipto"})`;
          const weight = l.initialWeightKg || 1;
          map.set(label, (map.get(label) || 0) + weight);
          total += weight;
        });
        return Array.from(map.entries()).map(([name, weight]) => ({
          name,
          percent: Math.round((weight / (total || 1)) * 100),
          cert: "Rastreabilidade Cadeia de Custódia",
        }));
      })()
    : [];

  // Emissões calculadas dos lotes reais
  const emissionsData: EmissionsDataPoint[] = totalCo2Toneladas > 0
    ? [
        { month: "Mês Atual", evitado: Number(totalCo2Toneladas.toFixed(1)), gerado: Number((totalCo2Toneladas * 0.12).toFixed(1)) }
      ]
    : [];

  const handleExport = (format: "PDF" | "CSV") => {
    try {
      generateReport("rep-2", format, dataContext, "quarter");
      showToast(`Relatório ESG exportado em ${format} com sucesso!`, "success");
    } catch {
      showToast("Erro ao exportar relatório ESG.", "error");
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Sustentabilidade & ESG"
          description="Balanço de carbono, descarbonização siderúrgica e rastreabilidade de florestas 100% plantadas."
        />
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport("PDF")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-verde-ambiental text-white font-bold text-xs hover:bg-verde-ambiental/90 transition-all shadow-md cursor-pointer"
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              CO₂ Evitado Acumulado
            </span>
            <Leaf className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">{totalCo2Formatted}</span>
            <span className="text-lg font-bold text-verde-ambiental">toneladas</span>
          </div>
          <span className="text-xs text-verde-ambiental font-semibold mt-2">
            vs. Carvão Mineral Fóssil
          </span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Impacto Equivalente
            </span>
            <Trees className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">
              ~{arvoresSalvas.toLocaleString("pt-BR")}
            </span>
            <span className="text-xs text-texto-secundario font-semibold">
              árvores poupadas
            </span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">
            Equivalência de absorção anual
          </span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Créditos de Carbono
            </span>
            <Globe className="w-5 h-5 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">
              R$ {creditosValorReais.toLocaleString("pt-BR")}
            </span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">
            Potencial de comercialização
          </span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Origem Florestal
            </span>
            <ShieldCheck className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-verde-ambiental">100%</span>
            <span className="text-xs text-texto-secundario">Reflorestamento</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">
            Certificação FSC e PEFC ativa
          </span>
        </div>
      </div>

      {/* Chart Section: CO2 Avoided vs Mineral */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
                Redução de Emissões de Carbono (t CO₂e)
              </h3>
              <p className="text-xs text-texto-secundario mt-0.5">
                Comparativo mensal de emissões evitadas na siderurgia verde
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5 text-verde-ambiental">
                <span className="w-2.5 h-2.5 rounded-full bg-verde-ambiental" />
                <span>CO₂ Evitado (CarvoTrack)</span>
              </div>
            </div>
          </div>

          <div className="h-[260px] w-full mt-2">
            {emissionsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={emissionsData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#849B62" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#849B62" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242019" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#918B82", fontSize: 11 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#918B82", fontSize: 11 }}
                    tickFormatter={(v) => `${v}t`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1B1915",
                      borderColor: "#30251C",
                      color: "#E8E3D9",
                      borderRadius: "8px",
                    }}
                    formatter={(value: unknown) => [`${value} toneladas`, "CO₂ Evitado"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="evitado"
                    stroke="#849B62"
                    strokeWidth={2.5}
                    fill="url(#colorGreen)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title="Sem dados de emissões"
                description="Os gráficos de redução de carbono aparecerão aqui conforme as produções avançam."
              />
            )}
          </div>
        </div>

        {/* Origin Breakdown */}
        <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
            Rastreabilidade de Florestas
          </h3>

          <div className="space-y-4">
            {originsData.length > 0 ? (
              originsData.map((item) => (
                <div key={item.name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-texto truncate">{item.name}</span>
                    <span className="font-bold text-verde-ambiental">{item.percent}%</span>
                  </div>
                  <div className="w-full bg-superficie-elevada h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-verde-ambiental h-full rounded-full"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-texto-secundario flex items-center gap-1">
                    <FileCheck2 className="w-3 h-3 text-verde-ambiental" /> Selo: {item.cert}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-texto-secundario text-center py-6">
                Nenhum dado de rastreabilidade disponível.
              </p>
            )}
          </div>

          <div className="mt-auto pt-4 border-t border-madeira/30 text-center">
            <p className="text-[11px] text-texto-secundario">
              Auditado conforme diretrizes do Código Florestal Brasileiro (Lei 12.651).
            </p>
          </div>
        </div>
      </div>

      {/* Sustainable Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="w-10 h-10 rounded-xl bg-verde-ambiental/10 border border-verde-ambiental/30 flex items-center justify-center text-verde-ambiental mb-3">
            <Flame className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-texto mb-1">Queima de Gases & Copoluição Zero</h4>
          <p className="text-xs text-texto-secundario leading-relaxed">
            Nossos fornos com queimadores integrados pós-combustão eliminam 95% do metano (CH₄) e alcatrão, transformando fumaça em vapor limpo.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-3">
            <Droplets className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-texto mb-1">Reaproveitamento de Água e Cinzas</h4>
          <p className="text-xs text-texto-secundario leading-relaxed">
            Circuito fechado de resfriamento e neutralização de solo agrícola através da doação de cinzas ricas em potássio para produtores locais.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="w-10 h-10 rounded-xl bg-ambar/10 border border-ambar/30 flex items-center justify-center text-ambar mb-3">
            <Award className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-texto mb-1">Certificação Siderurgia Verde</h4>
          <p className="text-xs text-texto-secundario leading-relaxed">
            Garantia de bio-redutor para produção de aço verde com baixo teor de cinzas e granulometria controlada para máxima eficiência térmica.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
