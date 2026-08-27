"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  FileText,
  Download,
  Calendar,
  Filter,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Sparkles,
  BarChart2,
  Layers,
  Leaf,
  Scale
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GeneratedReport {
  id: string;
  name: string;
  category: string;
  period: string;
  format: "PDF" | "XLSX" | "CSV";
  generatedAt: string;
  fileSize: string;
}

const TEMPLATES = [
  {
    id: "rep-1",
    title: "RelatÃ³rio Consolidado de ProduÃ§Ã£o & Rendimento",
    description: "AnÃ¡lise completa de madeira processada, carvÃ£o produzido, rendimento gravimÃ©trico por bateria e operador.",
    icon: BarChart2,
    color: "text-brasa",
    bg: "bg-brasa/10",
    border: "border-brasa/20",
    frequency: "Mensal",
  },
  {
    id: "rep-2",
    title: "BalanÃ§o de Carbono & Sustentabilidade ESG",
    description: "CÃ¡lculo oficial de COâ‚‚ evitado, rastreabilidade de florestas plantadas e conformidade para siderurgia verde.",
    icon: Leaf,
    color: "text-verde-ambiental",
    bg: "bg-verde-ambiental/10",
    border: "border-verde-ambiental/20",
    frequency: "Trimestral",
  },
  {
    id: "rep-3",
    title: "EficiÃªncia TÃ©rmica & Telemetria de Fornos",
    description: "Curvas de temperatura de pirÃ³lise, tempos de ciclo (secagem/queima/resfriamento) e paradas de manutenÃ§Ã£o.",
    icon: Layers,
    color: "text-ambar",
    bg: "bg-ambar/10",
    border: "border-ambar/20",
    frequency: "Semanal",
  },
  {
    id: "rep-4",
    title: "ConferÃªncia de BalanÃ§a & Rendimento de Lotes",
    description: "Auditoria gravimÃ©trica detalhada: peso bruto de madeira verde vs. peso lÃ­quido de carvÃ£o descarregado.",
    icon: Scale,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    frequency: "Por Lote",
  },
];

const RECENT_REPORTS: GeneratedReport[] = [
  {
    id: "gen-1",
    name: "Relatorio_Producao_Consolidado_Julho_2026.pdf",
    category: "ProduÃ§Ã£o",
    period: "01/07/2026 - 31/07/2026",
    format: "PDF",
    generatedAt: "01/08/2026 Ã s 08:30",
    fileSize: "2.4 MB",
  },
  {
    id: "gen-2",
    name: "Balanco_Carbono_ESG_Q2_2026.pdf",
    category: "Sustentabilidade",
    period: "01/04/2026 - 30/06/2026",
    format: "PDF",
    generatedAt: "05/07/2026 Ã s 14:15",
    fileSize: "4.1 MB",
  },
  {
    id: "gen-3",
    name: "Rendimento_Gravimetrico_Lotes_Ativos.xlsx",
    category: "Rendimento",
    period: "Ãšltimos 30 Dias",
    format: "XLSX",
    generatedAt: "Hoje Ã s 09:12",
    fileSize: "840 KB",
  },
  {
    id: "gen-4",
    name: "Telemetria_Temperaturas_Fornos_Bateria_A.csv",
    category: "Telemetria",
    period: "Ãšltimos 7 Dias",
    format: "CSV",
    generatedAt: "Ontem Ã s 18:45",
    fileSize: "1.2 MB",
  },
];

export default function RelatoriosPage() {
  const [period, setPeriod] = useState("month");
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  const handleGenerate = (id: string) => {
    setIsGenerating(id);
    setTimeout(() => {
      setIsGenerating(null);
      alert("RelatÃ³rio gerado com sucesso! O download comeÃ§arÃ¡ automaticamente.");
    }, 1200);
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Central de RelatÃ³rios & InteligÃªncia"
        description="GeraÃ§Ã£o de balanÃ§os analÃ­ticos, relatÃ³rios ESG e auditorias de produÃ§Ã£o para exportaÃ§Ã£o em PDF e Excel."
      />

      {/* Quick Generation Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            RelatÃ³rios PrÃ©-Configurados DisponÃ­veis
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-texto-secundario">PerÃ­odo PadrÃ£o:</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-superficie border border-madeira/50 rounded-lg px-2.5 py-1 text-xs text-texto outline-none focus:border-brasa"
            >
              <option value="today">Hoje</option>
              <option value="week">Ãšltimos 7 Dias</option>
              <option value="month">Este MÃªs</option>
              <option value="quarter">Ãšltimo Trimestre</option>
              <option value="year">Ano de 2026</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TEMPLATES.map((item) => {
            const Icon = item.icon;
            const generating = isGenerating === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between p-5 rounded-2xl bg-superficie border border-madeira/50 hover:border-madeira-clara transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.bg} border ${item.border} ${item.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-texto">{item.title}</h3>
                        <span className="text-[10px] font-semibold text-texto-secundario uppercase tracking-wider">
                          FrequÃªncia Recomendada: {item.frequency}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-texto-secundario leading-relaxed mb-4">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-madeira/30">
                  <span className="text-[11px] text-texto-secundario flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> GeraÃ§Ã£o instantÃ¢nea
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleGenerate(item.id)}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-superficie-elevada border border-madeira/50 hover:border-madeira-clara text-xs font-semibold text-texto hover:text-brasa transition-all"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-verde-ambiental" />
                      <span>XLSX</span>
                    </button>

                    <button
                      onClick={() => handleGenerate(item.id)}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brasa text-fundo font-bold text-xs shadow-md hover:bg-brasa/90 transition-all disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{generating ? "Gerando..." : "Gerar PDF"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History of Generated Reports */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
          HistÃ³rico de RelatÃ³rios Gerados Recentemente
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Arquivo</th>
                <th className="pb-3">Categoria</th>
                <th className="pb-3">PerÃ­odo Coberto</th>
                <th className="pb-3">Data de GeraÃ§Ã£o</th>
                <th className="pb-3">Tamanho</th>
                <th className="pb-3 text-right">AÃ§Ã£o</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {RECENT_REPORTS.map((rep) => (
                <tr key={rep.id} className="hover:bg-superficie-elevada/40 transition-colors">
                  <td className="py-3.5 font-bold text-texto flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brasa shrink-0" />
                    <span className="truncate max-w-xs">{rep.name}</span>
                  </td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 rounded-full bg-superficie-elevada border border-madeira/40 text-[10px] font-semibold text-texto-secundario">
                      {rep.category}
                    </span>
                  </td>
                  <td className="py-3.5 text-texto-secundario">{rep.period}</td>
                  <td className="py-3.5 text-texto-secundario">{rep.generatedAt}</td>
                  <td className="py-3.5 text-texto-secundario">{rep.fileSize}</td>
                  <td className="py-3.5 text-right">
                    <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="inline-flex items-center gap-1 text-brasa font-bold hover:underline">
                      <Download className="w-3.5 h-3.5" /> Baixar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}


