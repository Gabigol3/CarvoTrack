"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  ArrowRight,
  Mail,
  Calendar,
  ShieldCheck,
  FileCheck2,
  X,
  Plus,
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
import {
  getIssuedReportsAction,
  recordIssuedReportAction,
  getScheduledReportsAction,
  scheduleReportEmailAction,
  IssuedReportDTO,
  ScheduledReportDTO,
} from "@/actions/reports";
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

  const [period, setPeriod] = useState<ReportPeriod | "custom">("month");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [isOfficialDocument, setIsOfficialDocument] = useState(true);

  const [generatingKey, setGeneratingKey] = useState<string | null>(null);
  const [recentReports, setRecentReports] = useState<GeneratedReportItem[]>([]);
  const [issuedDbReports, setIssuedDbReports] = useState<IssuedReportDTO[]>([]);
  const [scheduledReports, setScheduledReports] = useState<ScheduledReportDTO[]>([]);

  // Modal Agendamento Recorrente
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleTemplateId, setScheduleTemplateId] = useState<ReportId>("rep-1");
  const [scheduleFrequency, setScheduleFrequency] = useState<"weekly" | "monthly">("weekly");
  const [scheduleEmails, setScheduleEmails] = useState("diretoria@carvotrack.com, gerencia@carvotrack.com");
  const [scheduleFormat, setScheduleFormat] = useState<"pdf" | "xlsx">("pdf");
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);

  const isAllowedToExport = canGenerateReports(user?.role);

  // Carregar histórico de emissões do PostgreSQL e agendamentos
  useEffect(() => {
    async function loadReportsData() {
      try {
        const [dbReports, dbSched] = await Promise.all([
          getIssuedReportsAction(),
          getScheduledReportsAction(),
        ]);
        if (dbReports) setIssuedDbReports(dbReports);
        if (dbSched) setScheduledReports(dbSched);
      } catch (err) {
        console.error("Erro ao carregar histórico de relatórios:", err);
      }
    }
    loadReportsData();
  }, []);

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
      const effectivePeriod: ReportPeriod = period === "custom" ? "all" : period;
      const item = await generateReport(templateId, format, dataContext, effectivePeriod);
      setRecentReports((prev) => [item, ...prev]);

      // Registra a emissão permanentemente no banco PostgreSQL (Plano 14 - Item 2.2)
      await recordIssuedReportAction({
        title: template.title,
        templateId,
        format: format.toLowerCase() as "pdf" | "xlsx",
        period: period === "custom" && customStartDate ? `${customStartDate} até ${customEndDate}` : period,
        generatedBy: user?.name || (user as any)?.nome || "Gestor Industrial",
        fileSizeKb: 380,
        isOfficial: isOfficialDocument,
      });

      // Recarrega o histórico no banco
      const updatedList = await getIssuedReportsAction();
      setIssuedDbReports(updatedList);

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
        await generateReport(rep.templateId, rep.format, dataContext, period === "custom" ? "all" : period);
      }
    } catch {
      showToast("Erro ao baixar relatório do histórico.", "error");
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailsList = scheduleEmails.split(",").map((s) => s.trim()).filter(Boolean);
    if (emailsList.length === 0) {
      showToast("Informe ao menos um e-mail de destinatário.", "warning");
      return;
    }

    const tpl = REPORT_TEMPLATES.find((t) => t.id === scheduleTemplateId);
    setIsSavingSchedule(true);
    try {
      const res = await scheduleReportEmailAction({
        reportTitle: tpl?.title || "Relatório Analítico",
        frequency: scheduleFrequency,
        recipients: emailsList,
        format: scheduleFormat,
      });

      if (res.success && res.scheduled) {
        setScheduledReports((prev) => [res.scheduled!, ...prev]);
        showToast(`Envio programado com sucesso para ${emailsList.length} destinatários!`, "success");
        setIsScheduleModalOpen(false);
      } else {
        showToast(res.error || "Erro ao agendar relatório.", "error");
      }
    } catch {
      showToast("Falha de conexão ao agendar relatório.", "error");
    } finally {
      setIsSavingSchedule(false);
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Central de Relatórios & Inteligência"
          description="Emissão oficial de balanços analíticos, relatórios ESG, telemetria térmica, auditorias de balança e agendamento automático por e-mail."
        />
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-sm transition-all"
          >
            <Mail className="w-4 h-4 text-brasa" />
            Agendar por E-mail
          </button>
        </div>
      </div>

      {/* Banner de Restrição por Cargo */}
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

      {/* Filtros de Emissão: Range Picker & Homologação */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 rounded-2xl bg-superficie border border-madeira/50">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-texto-secundario whitespace-nowrap">
              Período de Análise:
            </span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as any)}
              className="bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-1.5 text-xs font-semibold text-texto outline-none focus:border-brasa transition-colors cursor-pointer"
            >
              <option value="today">Hoje</option>
              <option value="week">Últimos 7 Dias</option>
              <option value="month">Este Mês</option>
              <option value="quarter">Último Trimestre</option>
              <option value="year">Ano de 2026</option>
              <option value="all">Todos os Registros</option>
              <option value="custom">📅 Período Personalizado</option>
            </select>
          </div>

          {/* Date Range Picker Flexível (Plano 14 - Item 2.3) */}
          {period === "custom" && (
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-2.5 py-1.5 text-xs text-texto focus:border-brasa outline-none"
              />
              <span className="text-texto-secundario">até</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-2.5 py-1.5 text-xs text-texto focus:border-brasa outline-none"
              />
            </div>
          )}
        </div>

        {/* Toggle de Marca d'água / Documento Oficial (Plano 14 - Item 2.4) */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-texto select-none">
            <input
              type="checkbox"
              checked={isOfficialDocument}
              onChange={(e) => setIsOfficialDocument(e.target.checked)}
              className="h-4 w-4 rounded border-madeira text-brasa accent-brasa"
            />
            <span className="flex items-center gap-1 font-semibold">
              <ShieldCheck className={isOfficialDocument ? "w-4 h-4 text-verde-ambiental" : "w-4 h-4 text-texto-secundario"} />
              {isOfficialDocument ? "Documento Oficial com Carimbo SEFAZ" : "Rascunho Preliminar (Marca d'água)"}
            </span>
          </label>
        </div>
      </div>

      {/* Cards de Modelos de Relatórios */}
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brasa" />
            Relatórios Disponíveis para Exportação
          </h2>
          <p className="text-xs text-texto-secundario mt-0.5">
            Selecione o relatório e exporte os dados consolidados em documento PDF oficial ou planilha Excel formatada.
          </p>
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
                          ? "bg-brasa text-white shadow-md hover:bg-brasa/90 disabled:opacity-50 cursor-pointer"
                          : "bg-madeira/20 text-texto-secundario border border-madeira/40 cursor-not-allowed"
                      )}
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

      {/* Histórico Centralizado de Relatórios Emitidos no Sistema (PostgreSQL) */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-verde-ambiental" />
              Histórico Centralizado de Relatórios Oficiais (PostgreSQL)
            </h3>
            <p className="text-xs text-texto-secundario mt-0.5">
              Auditoria de relatórios emitidos na carvoaria com carimbo de autenticidade e rastreabilidade temporal.
            </p>
          </div>
          <span className="text-xs text-texto-secundario">{issuedDbReports.length} documentos registrados</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Título do Documento</th>
                <th className="pb-3">Formato</th>
                <th className="pb-3">Período</th>
                <th className="pb-3">Emitido Por</th>
                <th className="pb-3">Autenticidade</th>
                <th className="pb-3 text-right">Data & Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {issuedDbReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-superficie-elevada/40 transition-colors">
                  <td className="py-3.5 font-bold text-texto flex items-center gap-2">
                    {rep.format === "pdf" ? (
                      <FileText className="w-4 h-4 text-brasa shrink-0" />
                    ) : (
                      <FileSpreadsheet className="w-4 h-4 text-verde-ambiental shrink-0" />
                    )}
                    <span className="truncate max-w-sm">{rep.title}</span>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase",
                        rep.format === "pdf"
                          ? "bg-brasa/15 text-brasa border-brasa/30"
                          : "bg-verde-ambiental/15 text-verde-ambiental border-verde-ambiental/30"
                      )}
                    >
                      {rep.format}
                    </span>
                  </td>
                  <td className="py-3.5 text-texto-secundario">{rep.period}</td>
                  <td className="py-3.5 text-texto-secundario">{rep.generatedBy}</td>
                  <td className="py-3.5">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-md text-[10px] font-semibold border",
                        rep.isOfficial
                          ? "bg-verde-ambiental/10 text-verde-ambiental border-verde-ambiental/30"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      )}
                    >
                      {rep.isOfficial ? "OFICIAL SEFAZ" : "RASCUNHO"}
                    </span>
                  </td>
                  <td className="py-3.5 text-right text-texto-secundario">
                    {new Date(rep.createdAt).toLocaleString("pt-BR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Relatórios com Envio Agendado por E-mail (Plano 14 - Item 3.D) */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-2">
              <Mail className="w-4 h-4 text-sky-400" />
              Rotinas de Envio Automático por E-mail (Cron Jobs)
            </h3>
            <p className="text-xs text-texto-secundario mt-0.5">
              Envio programado de resumos de produção e ESG para a diretoria e auditoria externa.
            </p>
          </div>
          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="text-xs text-brasa font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Novo Agendamento
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scheduledReports.map((sch) => (
            <div
              key={sch.id}
              className="p-4 rounded-xl bg-superficie-elevada/40 border border-madeira/30 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-texto text-sm">{sch.reportTitle}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 uppercase">
                    {sch.frequency === "weekly" ? "Semanal (Segunda 07h)" : "Mensal (Dia 1º)"}
                  </span>
                </div>
                <p className="text-xs text-texto-secundario mt-1">
                  Destinatários: <strong className="text-texto">{sch.recipients.join(", ")}</strong>
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-texto-secundario border-t border-madeira/20 pt-2">
                <span>Formato: <strong className="text-texto uppercase">{sch.format}</strong></span>
                <span className="text-verde-ambiental font-semibold">● Rotina Ativa</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal: Agendamento de Relatório por E-mail */}
      <AnimatePresence>
        {isScheduleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-brasa" />
                  <h3 className="text-lg font-bold text-texto">Agendar Envio por E-mail</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveSchedule} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Modelo de Relatório</label>
                  <select
                    value={scheduleTemplateId}
                    onChange={(e) => setScheduleTemplateId(e.target.value as ReportId)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  >
                    {REPORT_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Frequência</label>
                    <select
                      value={scheduleFrequency}
                      onChange={(e) => setScheduleFrequency(e.target.value as any)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    >
                      <option value="weekly">Semanal (Segunda-feira 07h)</option>
                      <option value="monthly">Mensal (Todo dia 1º 07h)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Formato</label>
                    <select
                      value={scheduleFormat}
                      onChange={(e) => setScheduleFormat(e.target.value as any)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    >
                      <option value="pdf">PDF Diagramado Oficial</option>
                      <option value="xlsx">Planilha Excel (XLSX)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">
                    E-mails de Destino (separados por vírgula)
                  </label>
                  <input
                    type="text"
                    required
                    value={scheduleEmails}
                    onChange={(e) => setScheduleEmails(e.target.value)}
                    placeholder="diretoria@carvotrack.com, auditoria@empresa.com"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsScheduleModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingSchedule}
                    className="px-5 py-2 bg-brasa text-white font-bold rounded-xl text-xs hover:bg-brasa/90 shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSavingSchedule ? "Agendando..." : "Salvar Agendamento"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

