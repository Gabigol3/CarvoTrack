"use server";

import { prisma } from "@/lib/prisma";
import { $Enums } from "@prisma/client";
import type { Furnace, FurnaceOperationalStatus } from "@/types/furnace";
import { getOrCreateDefaultUnit } from "./unit";
import { getSession } from "@/lib/session";
import { validateFurnaceLotCapacity } from "@/lib/furnace-validation";

type StatusForno = $Enums.StatusForno;

const STATUS_TO_PRISMA: Record<FurnaceOperationalStatus, StatusForno> = {
  available: "LIVRE",
  loading: "CARREGANDO",
  drying: "SECAGEM",
  carbonization: "CARBONIZACAO",
  producing: "PRODUZINDO",
  cooling: "RESFRIAMENTO",
  finished: "FINALIZADO",
  maintenance: "MANUTENCAO",
  alert: "ALERTA",
  disabled: "DESATIVADO",
};

const PRISMA_TO_STATUS: Record<StatusForno, FurnaceOperationalStatus> = {
  LIVRE: "available",
  CARREGANDO: "loading",
  SECAGEM: "drying",
  CARBONIZACAO: "carbonization",
  PRODUZINDO: "producing",
  RESFRIAMENTO: "cooling",
  FINALIZADO: "finished",
  MANUTENCAO: "maintenance",
  ALERTA: "alert",
  DESATIVADO: "disabled",
};

export async function getFurnacesAction(): Promise<Furnace[]> {
  try {
    const list = await prisma.forno.findMany({
      where: { deletadoEm: null },
      include: {
        unidade: true,
        sensores: true,
      },
      orderBy: { criadoEm: "asc" },
    });

    return list.map((f: any) => ({
      id: f.id,
      name: f.nome,
      code: f.codigo,
      unitId: f.unidadeId,
      unitName: f.unidade?.nome ?? "Unidade Matriz",
      location: f.localizacao ?? f.unidade?.nome ?? "Unidade Matriz",
      capacityKg: Number(f.capacidadeKg),
      model: f.modelo ?? "Tradicional Superfície",
      type: f.tipo ?? "Alvenaria",
      status: PRISMA_TO_STATUS[f.status as StatusForno] ?? "available",
      currentTemperature: f.temperaturaAtual ? Number(f.temperaturaAtual) : null,
      targetTemperature: f.temperaturaAlvo ? Number(f.temperaturaAlvo) : null,
      maxTemperature: f.temperaturaMaxima !== null && f.temperaturaMaxima !== undefined ? Number(f.temperaturaMaxima) : 500,
      currentBatchCode: null,
      currentLotId: null,
      progressPercentage: Number(f.percentualProgresso),
      currentStage: f.etapaAtual,
      operationStartedAt: f.inicioOperacao ? new Date(f.inicioOperacao).toISOString() : null,
      estimatedCompletionAt: f.previsaoFim ? new Date(f.previsaoFim).toISOString() : null,
      operatorName: null,
      sensorIds: (f.sensores || []).map((s: any) => s.id),
      sensorOnline: Boolean(f.sensorOnline),
      lastSensorUpdate: f.ultimaAtualizacaoSensor ? new Date(f.ultimaAtualizacaoSensor).toISOString() : null,
      totalBatches: f.totalFornadas,
      createdAt: new Date(f.criadoEm).toISOString(),
    }));
  } catch (error) {
    console.error("Erro ao buscar fornos no banco:", error);
    return [];
  }
}

export async function createFurnaceAction(furnace: Furnace): Promise<{ success: boolean; furnace?: Furnace; error?: string }> {
  try {
    const session = await getSession();
    const normalizedRole = session?.role?.toLowerCase();
    if (session && normalizedRole && !["admin", "engenheiro"].includes(normalizedRole)) {
      return { success: false, error: "Operadores não possuem permissão para cadastrar fornos industriais." };
    }

    const defaultUnitRes = await getOrCreateDefaultUnit();
    const effectiveUnitId = defaultUnitRes.unit?.id ?? furnace.unitId;

    const created = await prisma.forno.create({
      data: {
        id: furnace.id.startsWith("forno_") ? undefined : furnace.id,
        unidadeId: effectiveUnitId,
        nome: furnace.name,
        codigo: furnace.code,
        localizacao: furnace.location,
        capacidadeKg: furnace.capacityKg,
        modelo: furnace.model,
        tipo: furnace.type,
        status: STATUS_TO_PRISMA[furnace.status] ?? "LIVRE",
        temperaturaAtual: furnace.currentTemperature ?? null,
        temperaturaAlvo: furnace.targetTemperature ?? null,
        temperaturaMaxima: furnace.maxTemperature ?? 500,
        percentualProgresso: furnace.progressPercentage,
        etapaAtual: furnace.currentStage ?? null,
        inicioOperacao: furnace.operationStartedAt ? new Date(furnace.operationStartedAt) : null,
        previsaoFim: furnace.estimatedCompletionAt ? new Date(furnace.estimatedCompletionAt) : null,
        sensorOnline: furnace.sensorOnline,
        ultimaAtualizacaoSensor: furnace.lastSensorUpdate ? new Date(furnace.lastSensorUpdate) : null,
        totalFornadas: furnace.totalBatches,
      },
      include: {
        unidade: true,
        sensores: true,
      },
    });

    return {
      success: true,
      furnace: {
        ...furnace,
        id: created.id,
        unitId: created.unidadeId,
        unitName: created.unidade?.nome ?? furnace.unitName,
      },
    };
  } catch (error) {
    console.error("Erro ao criar forno no banco:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao salvar forno",
    };
  }
}

export async function updateFurnaceAction(id: string, patch: Partial<Furnace>): Promise<{ success: boolean; error?: string }> {
  try {
    if (patch.currentLotId) {
      const [furnaceDb, lotDb] = await Promise.all([
        prisma.forno.findUnique({ where: { id }, select: { capacidadeKg: true } }),
        prisma.loteMadeira.findUnique({ where: { id: patch.currentLotId }, select: { pesoInicialKg: true } }),
      ]);

      if (furnaceDb && lotDb) {
        const validation = validateFurnaceLotCapacity(Number(furnaceDb.capacidadeKg), Number(lotDb.pesoInicialKg));
        if (!validation.valid) {
          return { success: false, error: validation.message };
        }
      }
    }

    await prisma.forno.update({
      where: { id },
      data: {
        nome: patch.name,
        codigo: patch.code,
        localizacao: patch.location,
        capacidadeKg: patch.capacityKg !== undefined ? patch.capacityKg : undefined,
        modelo: patch.model,
        tipo: patch.type,
        status: patch.status ? STATUS_TO_PRISMA[patch.status] : undefined,
        temperaturaAtual: patch.currentTemperature !== undefined ? patch.currentTemperature : undefined,
        temperaturaAlvo: patch.targetTemperature !== undefined ? patch.targetTemperature : undefined,
        temperaturaMaxima: patch.maxTemperature !== undefined ? patch.maxTemperature : undefined,
        percentualProgresso: patch.progressPercentage !== undefined ? patch.progressPercentage : undefined,
        etapaAtual: patch.currentStage,
        inicioOperacao: patch.operationStartedAt ? new Date(patch.operationStartedAt) : undefined,
        previsaoFim: patch.estimatedCompletionAt ? new Date(patch.estimatedCompletionAt) : undefined,
        sensorOnline: patch.sensorOnline,
        ultimaAtualizacaoSensor: patch.lastSensorUpdate ? new Date(patch.lastSensorUpdate) : undefined,
        totalFornadas: patch.totalBatches,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar forno ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao atualizar" };
  }
}

export async function deleteFurnaceAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    const normalizedRole = session?.role?.toLowerCase();

    // Se houver sessão, verifica permissão (admin ou engenheiro)
    if (session && normalizedRole && !["admin", "engenheiro"].includes(normalizedRole)) {
      return { success: false, error: "Permissão insuficiente para desativar ou excluir fornos industriais (exclusivo Engenheiro e Administrador)." };
    }

    try {
      await prisma.forno.update({
        where: { id },
        data: { deletadoEm: new Date() },
      });
    } catch (dbErr) {
      console.warn(`Forno ${id} não localizado no PostgreSQL para soft delete, removendo da aplicação:`, dbErr);
    }

    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir forno ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao excluir forno" };
  }
}

export async function emergencySmotherFurnaceAction(
  furnaceId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    const operator = session?.name || "Operador Industrial";

    await prisma.forno.update({
      where: { id: furnaceId },
      data: {
        status: "RESFRIAMENTO",
        etapaAtual: "Abafamento de Emergência / Contenção Térmica",
        temperaturaAlvo: 50,
      },
    });

    try {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnaceId,
          titulo: "Protocolo de Abafamento de Emergência Acionado",
          descricao: `Motivo: ${reason}. Acionado por ${operator}. Entradas de ar e chaminés bloqueadas para conter fuga térmica.`,
          tipo: "alerta",
        },
      });
    } catch (e) {
      console.warn("Evento de abafamento não gravado:", e);
    }

    return { success: true };
  } catch (error) {
    console.error("Erro ao abafar forno:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao acionar protocolo de abafamento.",
    };
  }
}

export async function recordFurnaceMaintenanceAction(
  furnaceId: string,
  data: { tipo: string; descricao: string; tecnico: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    await (prisma as any).eventoForno.create({
      data: {
        fornoId: furnaceId,
        titulo: `Manutenção: ${data.tipo}`,
        descricao: `${data.descricao} (Responsável Técnico: ${data.tecnico})`,
        tipo: "info",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Erro ao registrar manutenção do forno:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao registrar manutenção.",
    };
  }
}

export async function getFurnaceEventsAction(furnaceId: string) {
  try {
    const events = await (prisma as any).eventoForno.findMany({
      where: { fornoId: furnaceId },
      orderBy: { dataHora: "desc" },
      take: 20,
    });
    return events.map((ev: any) => ({
      id: ev.id,
      title: ev.titulo,
      description: ev.descricao ?? "",
      type: ev.tipo ?? "info",
      createdAt: ev.dataHora.toISOString(),
    }));
  } catch (error) {
    console.error("Erro ao buscar eventos do forno:", error);
    return [];
  }
}

export async function createFurnaceEventAction(
  furnaceId: string,
  event: { titulo: string; descricao?: string; tipo?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    await (prisma as any).eventoForno.create({
      data: {
        fornoId: furnaceId,
        titulo: event.titulo,
        descricao: event.descricao,
        tipo: event.tipo || "info",
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Erro ao criar evento do forno:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao registrar evento.",
    };
  }
}

export async function acknowledgeAlarmAction(
  furnaceId: string,
  alarmTitle: string,
  justification?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    const operator = session?.name || "Operador SCADA";

    await (prisma as any).eventoForno.create({
      data: {
        fornoId: furnaceId,
        titulo: `Alarme Reconhecido (ACK): ${alarmTitle}`,
        descricao: `Operador responsável: ${operator}. ${
          justification ? `Tratativa informada: ${justification}` : "Reconhecimento registrado sem anomalia crítica."
        }`,
        tipo: "sucesso",
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Erro ao registrar ACK de alarme:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao registrar ACK.",
    };
  }
}


