"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { useData } from "@/contexts/data-context";
import {
  Leaf,
  Trees,
  ShieldCheck,
  Award,
  Flame,
  ArrowUpRight,
  Download,
  FileCheck2,
  Droplets,
  Factory,
  Globe
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from "recharts";

const EMISSIONS_DATA = [
  { month: "Jan", evitado: 42, mineral: 98 },
  { month: "Fev", evitado: 48, mineral: 112 },
  { month: "Mar", evitado: 55, mineral: 128 },
  { month: "Abr", evitado: 52, mineral: 120 },
  { month: "Mai", evitado: 64, mineral: 145 },
  { month: "Jun", evitado: 70, mineral: 160 },
  { month: "Jul", evitado: 68, mineral: 155 },
  { month: "Ago", evitado: 78, mineral: 175 },
];

const ORIGINS_DATA = [
  { name: "Fazenda SÃ£o JoÃ£o (Curvelo)", percent: 45, cert: "FSC 100%" },
  { name: "Fazenda Boa Vista (Montes Claros)", percent: 28, cert: "PEFC" },
  { name: "Fazenda Cachoeira (Sete Lagoas)", percent: 18, cert: "FSC 100%" },
  { name: "Fazenda EsperanÃ§a (VÃ¡rzea da Palma)", percent: 9, cert: "Manejo SustentÃ¡vel" },
];

export default function SustentabilidadePage() {
  const { metrics } = useData();

  const totalCo2Toneladas = (metrics.co2ReducedKg / 1000);
  const totalCo2Formatted = totalCo2Toneladas.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const arvoresSalvas = Math.round(totalCo2Toneladas * 6.5);
  const creditosValorReais = Math.round(totalCo2Toneladas * 85); // R$ 85 por crÃ©dito de carbono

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
          description="BalanÃ§o de carbono, descarbonizaÃ§Ã£o siderÃºrgica e rastreabilidade de florestas 100% plantadas."
        />
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-superficie hover:bg-superficie-elevada border border-madeira/50 text-texto font-semibold text-xs transition-all shadow-sm">
          <Download className="w-4 h-4 text-verde-ambiental" />
          Exportar RelatÃ³rio ESG (PDF)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">COâ‚‚ Evitado Acumulado</span>
            <Leaf className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">{totalCo2Formatted}</span>
            <span className="text-lg font-bold text-verde-ambiental">toneladas</span>
          </div>
          <span className="text-xs text-verde-ambiental font-semibold mt-2">vs. CarvÃ£o Mineral FÃ³ssil</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Impacto Equivalente</span>
            <Trees className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">~{arvoresSalvas.toLocaleString("pt-BR")}</span>
            <span className="text-xs text-texto-secundario font-semibold">Ã¡rvores poupadas</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">EquivalÃªncia de absorÃ§Ã£o anual</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">CrÃ©ditos de Carbono</span>
            <Globe className="w-5 h-5 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">R$ {creditosValorReais.toLocaleString("pt-BR")}</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Potencial de comercializaÃ§Ã£o</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Origem Florestal</span>
            <ShieldCheck className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-verde-ambiental">100%</span>
            <span className="text-xs text-texto-secundario">Reflorestamento</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">CertificaÃ§Ã£o FSC e PEFC ativa</span>
        </div>
      </div>

      {/* Chart Section: CO2 Avoided vs Mineral */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
                ReduÃ§Ã£o de EmissÃµes de Carbono (t COâ‚‚e)
              </h3>
              <p className="text-xs text-texto-secundario mt-0.5">
                Comparativo mensal de emissÃµes geradas vs. evitadas na siderurgia verde
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5 text-verde-ambiental">
                <span className="w-2.5 h-2.5 rounded-full bg-verde-ambiental" />
                <span>COâ‚‚ Evitado (CarvoTrack)</span>
              </div>
            </div>
          </div>

          <div className="h-[260px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={EMISSIONS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#849B62" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#849B62" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#242019" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#918B82", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#918B82", fontSize: 11 }} tickFormatter={(v) => `${v}t`} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1B1915", borderColor: "#30251C", color: "#E8E3D9", borderRadius: "8px" }}
                  formatter={(value: unknown) => [`${value} toneladas`, "COâ‚‚ Evitado"]}
                />
                <Area type="monotone" dataKey="evitado" stroke="#849B62" strokeWidth={2.5} fill="url(#colorGreen)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Origin Breakdown */}
        <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
            Rastreabilidade de Florestas
          </h3>

          <div className="space-y-4">
            {ORIGINS_DATA.map((item) => (
              <div key={item.name} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-texto truncate">{item.name}</span>
                  <span className="font-bold text-verde-ambiental">{item.percent}%</span>
                </div>
                <div className="w-full bg-superficie-elevada h-2 rounded-full overflow-hidden">
                  <div className="bg-verde-ambiental h-full rounded-full" style={{ width: `${item.percent}%` }} />
                </div>
                <span className="text-[10px] text-texto-secundario flex items-center gap-1">
                  <FileCheck2 className="w-3 h-3 text-verde-ambiental" /> Selo: {item.cert}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-4 border-t border-madeira/30 text-center">
            <p className="text-[11px] text-texto-secundario">
              Auditado conforme diretrizes do CÃ³digo Florestal Brasileiro (Lei 12.651).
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
          <h4 className="text-sm font-bold text-texto mb-1">Queima de Gases & CopoluiÃ§Ã£o Zero</h4>
          <p className="text-xs text-texto-secundario leading-relaxed">
            Nossos fornos com queimadores integrados pÃ³s-combustÃ£o eliminam 95% do metano (CHâ‚„) e alcatrÃ£o, transformando fumaÃ§a em vapor limpo.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-3">
            <Droplets className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-texto mb-1">Reaproveitamento de Ãgua e Cinzas</h4>
          <p className="text-xs text-texto-secundario leading-relaxed">
            Circuito fechado de resfriamento e neutralizaÃ§Ã£o de solo agrÃ­cola atravÃ©s da doaÃ§Ã£o de cinzas ricas em potÃ¡ssio para produtores locais.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="w-10 h-10 rounded-xl bg-ambar/10 border border-ambar/30 flex items-center justify-center text-ambar mb-3">
            <Award className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-texto mb-1">CertificaÃ§Ã£o Siderurgia Verde</h4>
          <p className="text-xs text-texto-secundario leading-relaxed">
            Garantia de bio-redutor para produÃ§Ã£o de aÃ§o verde com baixo teor de cinzas e granulometria controlada para mÃ¡xima eficiÃªncia tÃ©rmica.
          </p>
        </div>
      </div>
    </motion.div>
  );
}


