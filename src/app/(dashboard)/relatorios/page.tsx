"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  FileText,
  Download,
  FileSpreadsheet,
  Clock,
  BarChart2,
  Layers,
  Leaf,
  Scale,
} from "lucide-react";
import { useData } from "@/contexts/data-context";
import { showToast } from "@/lib/toast";

interface GeneratedReport {
  id: string;
  name: string;
  category: string;
  period: string;
  format: "PDF" | "XLSX" | "JSON";
  generatedAt: string;
  fileSize: string;
  data: Record<string, unknown>;
}

const TEMPLATES = [
  {
    id: "rep-1",
    title: "Relatório Consolidado de Produção & Rendimento",
    description: "Análise completa de madeira processada, carvão produzido, rendimento gravimétrico por bateria e operador.",
    icon: BarChart2,
    color: "text-brasa",
    bg: "bg-brasa/10",
    border: "border-brasa/20",
    frequency: "Mensal",
  },
  {
    id: "rep-2",
    title: "Balanço de Carbono & Sustentabilidade ESG",
    description: "Cálculo oficial de CO₂ evitado, rastreabilidade de florestas plantadas e conformidade para siderurgia verde.",
    icon: Leaf,
    color: "text-verde-ambiental",
    bg: "bg-verde-ambiental/10",
    border: "border-verde-ambiental/20",
    frequency: "Trimestral",
  },
  {
    id: "rep-3",
    title: "Eficiência Térmica & Telemetria de Fornos",
    description: "Curvas de temperatura de pirólise, tempos de ciclo (secagem/queima/resfriamento) e paradas de manutenção.",
    icon: Layers,
    color: "text-ambar",
    bg: "bg-ambar/10",
    border: "border-ambar/20",
    frequency: "Semanal",
  },
  {
    id: "rep-4",
    title: "Conferência de Balança & Rendimento de Lotes",
    description: "Auditoria gravimétrica detalhada: peso bruto de madeira verde vs. peso líquido de carvão descarregado.",
    icon: Scale,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    frequency: "Por Lote",
  },
];

export default function RelatoriosPage() {
  const { furnaces, lots, orders, history, metrics } = useData();
  const [period, setPeriod] = useState("month");
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [recentReports, setRecentReports] = useState<GeneratedReport[]>([]);

  const handleGenerate = (id: string, format: "JSON" | "PDF" | "XLSX" = "JSON") => {
    const template = TEMPLATES.find((t) => t.id === id);
    if (!template) return;

    setIsGenerating(id);

    setTimeout(() => {
      setIsGenerating(null);

      const reportPayload = {
        titulo: template.title,
        periodo: period,
        formato: format,
        dataGeracao: new Date().toISOString(),
        resumo: {
          fornosAtivos: furnaces.length,
          lotesProcessados: lots.length,
          encomendas: orders.length,
          historicoCiclos: history.length,
          co2EvitadoKg: metrics.co2ReducedKg,
          rendimentoMedioPct: metrics.avgYieldPercentage,
        },
        dadosDetalhados: {
          fornos: furnaces,
          lotes: lots,
        },
      };

      const jsonStr = JSON.stringify(reportPayload, null, 2);
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(jsonStr);
      const fileName = `${template.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${period}.${format.toLowerCase()}`;

      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      const newReport: GeneratedReport = {
        id: `rep_${Date.now()}`,
        name: fileName,
        category: template.frequency,
        period: period.toUpperCase(),
        format,
        generatedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        fileSize: `${(jsonStr.length / 1024).toFixed(1)} KB`,
        data: reportPayload,
      };

      setRecentReports((prev) => [newReport, ...prev]);
      showToast(`Relatório "${template.title}" gerado e baixado com sucesso!`, "success");
    }, 600);
  };

  const handleDownloadExisting = (rep: GeneratedReport) => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(rep.data, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", rep.name);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast(`Download de "${rep.name}" iniciado.`, "success");
    } catch {
      showToast("Erro ao baixar relatório.", "error");
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Central de Relatórios & Inteligência"
        description="Geração de balanços analíticos, relatórios ESG e auditorias de produção para exportação."
      />

      {/* Quick Generation Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Relatórios Pré-Configurados Disponíveis
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-texto-secundario">Período Padrão:</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-superficie border border-madeira/50 rounded-lg px-2.5 py-1 text-xs text-texto outline-none focus:border-brasa"
            >
              <option value="today">Hoje</option>
              <option value="week">Últimos 7 Dias</option>
              <option value="month">Este Mês</option>
              <option value="quarter">Último Trimestre</option>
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
                          Frequência Recomendada: {item.frequency}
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
                    <Clock className="w-3.5 h-3.5" /> Geração instantânea
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleGenerate(item.id, "XLSX")}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-superficie-elevada border border-madeira/50 hover:border-madeira-clara text-xs font-semibold text-texto hover:text-brasa transition-all cursor-pointer disabled:opacity-50"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-verde-ambiental" />
                      <span>XLSX</span>
                    </button>

                    <button
                      onClick={() => handleGenerate(item.id, "JSON")}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brasa text-fundo font-bold text-xs shadow-md hover:bg-brasa/90 transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{generating ? "Gerando..." : "Gerar Dados"}</span>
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
          Histórico de Relatórios Gerados na Sessão
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Arquivo</th>
                <th className="pb-3">Categoria</th>
                <th className="pb-3">Período Coberto</th>
                <th className="pb-3">Hora de Geração</th>
                <th className="pb-3">Tamanho</th>
                <th className="pb-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {recentReports.map((rep) => (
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
                    <button
                      onClick={() => handleDownloadExisting(rep)}
                      className="inline-flex items-center gap-1 text-brasa font-bold hover:underline cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Baixar
                    </button>
                  </td>
                </tr>
              ))}
              {recentReports.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-texto-secundario">
                    Nenhum relatório gerado nesta sessão ainda. Escolha um dos modelos acima para exportar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
