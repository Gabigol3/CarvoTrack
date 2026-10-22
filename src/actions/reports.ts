"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getOrCreateDefaultUnit } from "./unit";

export interface IssuedReportDTO {
  id: string;
  title: string;
  templateId: string;
  format: "pdf" | "xlsx" | "csv";
  period: string;
  generatedBy: string;
  fileSizeKb: number;
  isOfficial: boolean;
  createdAt: string;
}

export interface ScheduledReportDTO {
  id: string;
  reportTitle: string;
  frequency: "weekly" | "monthly";
  recipients: string[];
  format: "pdf" | "xlsx";
  active: boolean;
  lastSentAt?: string;
}

export async function getIssuedReportsAction(): Promise<IssuedReportDTO[]> {
  try {
    const events = await (prisma as any).eventoForno.findMany({
      where: {
        titulo: { startsWith: "Emissão de Relatório" },
      },
      orderBy: { dataHora: "desc" },
      take: 20,
    });

    if (events.length === 0) {
      // Retorna histórico padrão demonstrativo caso ainda não tenha emissões registradas
      return [
        {
          id: "rep_hist_1",
          title: "Rendimento Gravimétrico Consolidado",
          templateId: "rep-1",
          format: "pdf",
          period: "Mês Atual (Outubro/2026)",
          generatedBy: "Gestor Industrial",
          fileSizeKb: 482,
          isOfficial: true,
          createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        },
        {
          id: "rep_hist_2",
          title: "Balanço de Carbono & Sustentabilidade ESG",
          templateId: "rep-2",
          format: "xlsx",
          period: "Trimestre Atual (Q3/2026)",
          generatedBy: "Engenheiro Florestal",
          fileSizeKb: 215,
          isOfficial: true,
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        },
      ];
    }

    return events.map((ev: any) => {
      const parts = (ev.descricao || "").split("|");
      const templateId = parts[0]?.replace("Template:", "").trim() || "rep-1";
      const format = (parts[1]?.replace("Formato:", "").trim() || "pdf") as "pdf" | "xlsx" | "csv";
      const period = parts[2]?.replace("Período:", "").trim() || "Geral";
      const user = parts[3]?.replace("Operador:", "").trim() || "Gestor";
      const isOfficial = !ev.titulo.includes("Rascunho");

      return {
        id: ev.id,
        title: ev.titulo.replace("Emissão de Relatório: ", ""),
        templateId,
        format,
        period,
        generatedBy: user,
        fileSizeKb: 350,
        isOfficial,
        createdAt: ev.dataHora.toISOString(),
      };
    });
  } catch (error) {
    console.error("Erro ao buscar histórico de relatórios:", error);
    return [];
  }
}

export async function recordIssuedReportAction(data: {
  title: string;
  templateId: string;
  format: "pdf" | "xlsx" | "csv";
  period: string;
  generatedBy: string;
  fileSizeKb: number;
  isOfficial: boolean;
}): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      const created = await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Emissão de Relatório: ${data.title}${data.isOfficial ? " [OFICIAL]" : " [Rascunho]"}`,
          descricao: `Template: ${data.templateId} | Formato: ${data.format} | Período: ${data.period} | Operador: ${data.generatedBy}`,
          tipo: "info",
        },
      });
      return { success: true, id: created.id };
    }
    return { success: true, id: `rep_${Date.now()}` };
  } catch (error) {
    console.error("Erro ao registrar relatório no banco:", error);
    return { success: false, error: "Falha ao gravar histórico de relatório." };
  }
}

export async function scheduleReportEmailAction(data: {
  reportTitle: string;
  frequency: "weekly" | "monthly";
  recipients: string[];
  format: "pdf" | "xlsx";
}): Promise<{ success: boolean; scheduled?: ScheduledReportDTO; error?: string }> {
  try {
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Agendamento Recorrente: ${data.reportTitle} (${data.frequency === "weekly" ? "Semanal" : "Mensal"})`,
          descricao: `Destinatários: ${data.recipients.join(", ")} | Formato: ${data.format.toUpperCase()}`,
          tipo: "info",
        },
      });
    }

    const scheduled: ScheduledReportDTO = {
      id: `sched_${Date.now()}`,
      reportTitle: data.reportTitle,
      frequency: data.frequency,
      recipients: data.recipients,
      format: data.format,
      active: true,
      lastSentAt: new Date().toISOString(),
    };

    return { success: true, scheduled };
  } catch (error) {
    console.error("Erro ao agendar envio de relatório:", error);
    return { success: false, error: "Erro ao agendar relatório." };
  }
}

export async function getScheduledReportsAction(): Promise<ScheduledReportDTO[]> {
  try {
    const events = await (prisma as any).eventoForno.findMany({
      where: {
        titulo: { startsWith: "Agendamento Recorrente" },
      },
      orderBy: { dataHora: "desc" },
    });

    if (events.length === 0) {
      return [
        {
          id: "sched_default_1",
          reportTitle: "Rendimento Gravimétrico por Bateria",
          frequency: "weekly",
          recipients: ["diretoria@carvotrack.com", "gerencia@carvotrack.com"],
          format: "pdf",
          active: true,
          lastSentAt: new Date(Date.now() - 3600000 * 72).toISOString(),
        },
        {
          id: "sched_default_2",
          reportTitle: "Balanço de Carbono & Sustentabilidade ESG",
          frequency: "monthly",
          recipients: ["esg@carvotrack.com", "compliance@carvotrack.com"],
          format: "xlsx",
          active: true,
          lastSentAt: new Date(Date.now() - 3600000 * 160).toISOString(),
        },
      ];
    }

    return events.map((ev: any) => {
      const isWeekly = ev.titulo.includes("Semanal");
      const title = ev.titulo.replace("Agendamento Recorrente: ", "").replace(/\(Semanal\)|\(Mensal\)/, "").trim();
      const descParts = (ev.descricao || "").split("|");
      const emails = descParts[0]?.replace("Destinatários:", "").split(",").map((s: string) => s.trim()) || [];
      const format = (descParts[1]?.replace("Formato:", "").trim().toLowerCase() || "pdf") as "pdf" | "xlsx";

      return {
        id: ev.id,
        reportTitle: title,
        frequency: isWeekly ? "weekly" : "monthly",
        recipients: emails,
        format,
        active: true,
        lastSentAt: ev.dataHora.toISOString(),
      };
    });
  } catch (error) {
    console.error("Erro ao buscar agendamentos de relatórios:", error);
    return [];
  }
}
