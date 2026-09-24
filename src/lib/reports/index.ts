import type {
  ReportId,
  ReportFormat,
  ReportPeriod,
  ReportContextData,
  GeneratedReportItem,
  ReportTemplate,
} from "./types";
import { generateProductionYieldReport } from "./generators/production-yield";
import { generateCarbonBalanceReport } from "./generators/carbon-balance";
import { generateThermalEfficiencyReport } from "./generators/thermal-efficiency";
import { generateScaleYieldReport } from "./generators/scale-yield";
import { generateGeneralOperationalReport } from "./generators/general-operational";

export * from "./types";
export * from "./utils";
export * from "./pdf-builder";
export * from "./csv-builder";
export * from "./excel-builder";

export const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: "rep-1",
    title: "Produção & Rendimento",
    subtitle: "Quanto entrou de madeira verde/seca, quanto carvão foi produzido e quanto custou",
    description:
      "Relatório principal da operação: balanço gravimétrico de madeira enfornada, carvão produzido, rendimento vs. meta (33%), perdas (finos/tiço) e custo por tonelada.",
    frequency: "Mensal",
    category: "Produção",
  },
  {
    id: "rep-2",
    title: "Carbono & ESG",
    subtitle: "Origem da biomassa, rastreabilidade ponta-a-ponta e indicadores ambientais",
    description:
      "Balanço de sustentabilidade: rastreabilidade de florestas plantadas (DOF/DOF+), CO₂ evitado calculado, matriz de rastreabilidade e pilares ESG (Ambiental, Social e Governança).",
    frequency: "Trimestral",
    category: "Sustentabilidade",
  },
  {
    id: "rep-3",
    title: "Eficiência Térmica & Telemetria",
    subtitle: "Desempenho dos fornos, sensores IoT, tempos de queima/resfriamento e anomalias",
    description:
      "Análise operacional dos sensores IoT: curvas térmicas de pirólise, tempos médios de ciclo, temperaturas min/méd/max, anomalias e ranking objetivo de fornos.",
    frequency: "Semanal",
    category: "Engenharia",
  },
  {
    id: "rep-4",
    title: "Balança & Lotes",
    subtitle: "Auditoria quantitativa de pesagens de entrada, saída, perdas e divergências",
    description:
      "Auditoria gravimétrica de pesagens rodoviárias: Peso Entrada -> Correção Umidade -> Madeira Seca -> Carvão -> Finos/Resíduos/Perdas -> Divergências com tolerância configurada.",
    frequency: "Por Lote",
    category: "Auditoria",
  },
  {
    id: "rep-5",
    title: "Geral Operacional",
    subtitle: "Visão executiva integrada de fornos, compras, estoques, transporte, custos e ESG",
    description:
      "Relatório executivo consolidado conectando todas as áreas: Fornos, Lotes, Sensores, Encomendas, Estoques, Transporte, Produção, Rendimento, Financeiro e Sustentabilidade.",
    frequency: "Mensal",
    category: "Executivo",
  },
];

export async function generateReport(
  templateId: ReportId,
  format: ReportFormat,
  context: ReportContextData,
  period: ReportPeriod = "month"
): Promise<GeneratedReportItem> {
  switch (templateId) {
    case "rep-1":
      return await generateProductionYieldReport(context, period, format);
    case "rep-2":
      return await generateCarbonBalanceReport(context, period, format);
    case "rep-3":
      return await generateThermalEfficiencyReport(context, period, format);
    case "rep-4":
      return await generateScaleYieldReport(context, period, format);
    case "rep-5":
      return await generateGeneralOperationalReport(context, period, format);
    default:
      throw new Error(`Modelo de relatório não encontrado: ${templateId}`);
  }
}
