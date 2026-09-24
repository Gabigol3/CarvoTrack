"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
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
  Briefcase,
  Sparkles,
  CheckCircle2,
  Lock,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { canGenerateReports } from "@/lib/permissions";
import { USER_ROLE_LABELS } from "@/types/user";
import { showToast } from "@/lib/toast";
import {
  generateReport,
  REPORT_TEMPLATES,
  type ReportId,
  type ReportFormat,
  type ReportPeriod,
  type GeneratedReportItem,
} from "@/lib/reports";
import { cn } from "@/lib/utils";

const ICONS_MAP: Record<ReportId, React.ElementType> = {
  "rep-1": BarChart2,
  "rep-2": Leaf,
  "rep-3": Layers,
  "rep-4": Scale,
  "rep-5": Briefcase,
};

const COLOR_MAP: Record<
  ReportId,
  { color: string; bg: string; border: string; accent: string }
> = {
  "rep-1": {
    color: "text-brasa",
    bg: "bg-brasa/10",
    border: "border-brasa/25",
    accent: "bg-brasa",
  },
  "rep-2": {
    color: "text-verde-ambiental",
    bg: "bg-verde-ambiental/10",
    border: "border-verde-ambiental/25",
    accent: "bg-verde-ambiental",
  },
  "rep-3": {
    color: "text-ambar",
    bg: "bg-ambar/10",
    border: "border-ambar/25",
    accent: "bg-ambar",
  },
  "rep-4": {
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/25",
    accent: "bg-sky-500",
  },
  "rep-5": {
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/25",
    accent: "bg-indigo-500",
  },
};

export default function RelatoriosPage() {
  const dataContext = useData();
  const { user } = useAuth();
  const { furnaces, lots, metrics } = dataContext;
  const [period, setPeriod] = useState<ReportPeriod>("month");
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);
  const [recentReports, setRecentReports] = useState<GeneratedReportItem[]>([]);

  const isAllowedToExport = canGenerateReports(user?.role);

  const handleGenerate = async (templateId: ReportId, format: ReportFormat) => {
    if (!isAllowedToExport) {
      showToast(
        `Acesso Negado: Seu cargo atual (${user ? USER_ROLE_LABELS[user.role] : "Operador"}) não possui permissão para emitir relatórios oficiais. Esta função é exclusiva para Gestores e Administradores.`,
        "error"
      );
      return;
    }

    const template = REPORT_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;

    const actionKey = `${templateId}_${format}`;
    setGeneratingKey(actionKey);

    try {
      const item = await generateReport(templateId, format, dataContext, period);
      setRecentReports((prev) => [item, ...prev]);
      showToast(
        `Relatório "${template.title}" exportado com sucesso em ${format}!`,
        "success"
      );
    } catch (err) {
      console.error("Erro ao gerar relatório:", err);
      showToast("Ocorreu um erro ao compilar o relatório.", "error");
    } finally {
      setGeneratingKey(null);
    }
  };

  const handleDownloadExisting = async (rep: GeneratedReportItem) => {
    try {
      if (rep.rawContent instanceof Blob) {
        const url = URL.createObjectURL(rep.rawContent);
        const anchor = document.createElement("a");
        anchor.setAttribute("href", url);
        anchor.setAttribute("download", rep.name);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        showToast(`Download de "${rep.name}" concluído.`, "success");
      } else {
        await generateReport(rep.templateId, rep.format, dataContext, period);
      }
    } catch {
      showToast("Erro ao baixar relatório do histórico.", "error");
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
        description="Emissão oficial de balanços analíticos, relatórios ESG, telemetria térmica, auditorias de balança e relatório geral executivo em PDF diagramado e planilhas Excel estruturadas."
      />

      {/* Banner de Restrição por Cargo (se usuário for Operador ou perfil sem permissão de relatórios) */}
      {!isAllowedToExport && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-red-500/10 via-amber-500/10 to-red-500/10 border border-amber-500/30">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 mt-0.5 sm:mt-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-texto flex items-center gap-2">
                Acesso Restrito: Emissão de Relatórios Oficiais
              </h3>
              <p className="text-xs text-texto-secundario mt-0.5 leading-relaxed">
                Seu perfil atual (<strong>{user ? USER_ROLE_LABELS[user.role] : "Operador"}</strong>) tem foco no cadastro de lotes e monitoramento de campo. Apenas <strong>Gestores</strong> e <strong>Administradores</strong> têm autorização para emitir balanços e relatórios oficiais em PDF ou Excel.
              </p>
            </div>
          </div>
          <Link
            href="/usuarios"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie-elevada hover:bg-brasa hover:text-carvao-profundo text-texto text-xs font-bold border border-madeira/50 hover:border-brasa transition-all whitespace-nowrap shrink-0 shadow-sm"
          >
            Simular como Gestor na Gestão de Usuários
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Ribbon de Resumo de Dados Operacionais */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-4 rounded-2xl bg-superficie border border-madeira/50">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario">
            Lotes em Histórico
          </span>
          <span className="text-lg font-black text-texto">{lots.length} lotes</span>
          <span className="text-[11px] text-verde-ambiental font-medium">
            {lots.filter((l) => l.status === "completed").length} concluídos
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario">
            Fornos Monitorados
          </span>
          <span className="text-lg font-black text-texto">{furnaces.length} unidades</span>
          <span className="text-[11px] text-ambar font-medium">
            {furnaces.filter((f) => f.status !== "available" && f.status !== "disabled").length} em operação
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario">
            Rendimento Médio
          </span>
          <span className="text-lg font-black text-texto">
            {metrics.avgYieldPercentage > 0
              ? `${metrics.avgYieldPercentage.toFixed(1)}%`
              : "0,0%"}
          </span>
          <span className="text-[11px] text-texto-secundario font-medium">Meta: 30% a 35%</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario">
            CO₂ Evitado Acumulado
          </span>
          <span className="text-lg font-black text-verde-ambiental">
            {(metrics.co2ReducedKg / 1000).toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}{" "}
            t
          </span>
          <span className="text-[11px] text-texto-secundario font-medium">Bio-redutor Verde</span>
        </div>
      </div>

      {/* Cards de Modelos de Relatórios */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brasa" />
              Relatórios Disponíveis para Exportação
            </h2>
            <p className="text-xs text-texto-secundario mt-0.5">
              Selecione o relatório e exporte os dados consolidados em documento PDF oficial ou planilha Excel formatada.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-medium text-texto-secundario whitespace-nowrap">
              Período de Análise:
            </span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as ReportPeriod)}
              className="bg-superficie border border-madeira/50 rounded-xl px-3 py-1.5 text-xs font-semibold text-texto outline-none focus:border-brasa transition-colors cursor-pointer"
            >
              <option value="today">Hoje</option>
              <option value="week">Últimos 7 Dias</option>
              <option value="month">Este Mês</option>
              <option value="quarter">Último Trimestre</option>
              <option value="year">Ano de 2026</option>
              <option value="all">Todos os Registros</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {REPORT_TEMPLATES.map((item) => {
            const Icon = ICONS_MAP[item.id] || BarChart2;
            const colors = COLOR_MAP[item.id] || COLOR_MAP["rep-1"];
            const isPdfGenerating = generatingKey === `${item.id}_PDF`;
            const isXlsxGenerating = generatingKey === `${item.id}_XLSX`;

            return (
              <div
                key={item.id}
                className={cn(
                  "flex flex-col justify-between p-5 lg:p-6 rounded-2xl bg-superficie border transition-all shadow-sm overflow-hidden group",
                  isAllowedToExport
                    ? "border-madeira/50 hover:border-madeira-clara"
                    : "border-madeira/30 opacity-90"
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform group-hover:scale-105",
                          colors.bg,
                          colors.border,
                          colors.color
                        )}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-texto leading-snug truncate">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-texto-secundario mt-0.5 line-clamp-1">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-texto-secundario leading-relaxed mb-5 min-h-[2.5rem]">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-4 border-t border-madeira/30">
                  <div className="flex items-center justify-between text-[11px] text-texto-secundario">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-ambar" />
                      Frequência:
                    </span>
                    <strong className="px-2 py-0.5 rounded-md bg-madeira/20 text-texto font-semibold text-[10px]">
                      {item.frequency}
                    </strong>
                  </div>

                  {/* Grid de Botões com Verificação de Permissão RBAC */}
                  <div className="grid grid-cols-2 gap-2 w-full">
                    {/* Botão PDF */}
                    <button
                      onClick={() => handleGenerate(item.id, "PDF")}
                      disabled={isPdfGenerating || isXlsxGenerating || !isAllowedToExport}
                      className={cn(
                        "flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs transition-all min-w-0",
                        isAllowedToExport
                          ? "bg-brasa text-carvao-profundo shadow-md hover:bg-brasa/90 disabled:opacity-50 cursor-pointer"
                          : "bg-madeira/20 text-texto-secundario border border-madeira/40 cursor-not-allowed"
                      )}
                      title={
                        isAllowedToExport
                          ? "Gerar e baixar relatório em formato PDF diagramado oficial"
                          : "Apenas Gestores e Administradores podem gerar relatórios"
                      }
                    >
                      {!isAllowedToExport ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 fill-current shrink-0" />
                      )}
                      <span className="truncate">
                        {!isAllowedToExport
                          ? "Requer Gestor"
                          : isPdfGenerating
                          ? "Gerando..."
                          : "Exportar PDF"}
                      </span>
                    </button>

                    {/* Botão Excel XLSX */}
                    <button
                      onClick={() => handleGenerate(item.id, "XLSX")}
                      disabled={isPdfGenerating || isXlsxGenerating || !isAllowedToExport}
                      className={cn(
                        "flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl font-bold text-xs transition-all min-w-0",
                        isAllowedToExport
                          ? "bg-superficie-elevada border border-verde-ambiental/40 text-verde-ambiental hover:bg-verde-ambiental/10 disabled:opacity-50 cursor-pointer"
                          : "bg-madeira/20 text-texto-secundario border border-madeira/40 cursor-not-allowed"
                      )}
                      title={
                        isAllowedToExport
                          ? "Gerar e baixar planilha formatada em Excel XLSX com formatação visual"
                          : "Apenas Gestores e Administradores podem gerar relatórios"
                      }
                    >
                      {!isAllowedToExport ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate">
                        {!isAllowedToExport
                          ? "Requer Gestor"
                          : isXlsxGenerating
                          ? "Gerando..."
                          : "Exportar Excel"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Histórico de Relatórios Gerados na Sessão */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-texto-secundario">
              Histórico de Relatórios Gerados na Sessão
            </h3>
            <p className="text-xs text-texto-secundario mt-0.5">
              Acesse e baixe novamente os arquivos gerados durante sua navegação.
            </p>
          </div>
          {recentReports.length > 0 && (
            <button
              onClick={() => setRecentReports([])}
              className="text-[11px] text-texto-secundario hover:text-brasa transition-colors cursor-pointer"
            >
              Limpar histórico
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Arquivo / Relatório</th>
                <th className="pb-3">Formato</th>
                <th className="pb-3">Período</th>
                <th className="pb-3">Hora de Geração</th>
                <th className="pb-3">Tamanho</th>
                <th className="pb-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {recentReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-superficie-elevada/40 transition-colors">
                  <td className="py-3.5 font-bold text-texto flex items-center gap-2">
                    {rep.format === "PDF" ? (
                      <FileText className="w-4 h-4 text-brasa shrink-0" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 text-verde-ambiental shrink-0" />
                    )}
                    <span className="truncate max-w-sm">{rep.name}</span>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold border",
                        rep.format === "PDF"
                          ? "bg-brasa/15 text-brasa border-brasa/30"
                          : "bg-verde-ambiental/15 text-verde-ambiental border-verde-ambiental/30"
                      )}
                    >
                      {rep.format}
                    </span>
                  </td>
                  <td className="py-3.5 text-texto-secundario">{rep.period}</td>
                  <td className="py-3.5 text-texto-secundario">{rep.generatedAt}</td>
                  <td className="py-3.5 text-texto-secundario">{rep.fileSize}</td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => handleDownloadExisting(rep)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-superficie-elevada hover:bg-superficie border border-madeira/50 text-texto hover:text-brasa text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Baixar
                    </button>
                  </td>
                </tr>
              ))}
              {recentReports.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-texto-secundario">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-madeira-clara/60" />
                      <p className="text-xs">
                        Nenhum relatório emitido nesta sessão. Escolha um dos modelos acima e clique em <strong>Exportar PDF</strong> ou <strong>Exportar Excel</strong>.
                      </p>
                    </div>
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
