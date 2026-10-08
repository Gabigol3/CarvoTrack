"use server";

import { prisma } from "@/lib/prisma";
import { $Enums } from "@prisma/client";
import type { Lot, LotStatus } from "@/types/lot";
import { getOrCreateDefaultUnit } from "./unit";

type StatusLote = $Enums.StatusLote;

const LOT_STATUS_TO_PRISMA: Record<LotStatus, StatusLote> = {
  available: "DISPONIVEL",
  carbonization: "CARBONIZACAO",
  completed: "FINALIZADO",
  cancelled: "CANCELADO",
};

const PRISMA_TO_LOT_STATUS: Record<StatusLote, LotStatus> = {
  DISPONIVEL: "available",
  CARBONIZACAO: "carbonization",
  FINALIZADO: "completed",
  CANCELADO: "cancelled",
};

export async function getLotsAction(): Promise<Lot[]> {
  try {
    const list = await prisma.loteMadeira.findMany({
      where: { deletadoEm: null },
      include: {
        ciclosProducao: {
          include: { forno: true },
          take: 1,
          orderBy: { iniciadoEm: "desc" },
        },
      },
      orderBy: { criadoEm: "desc" },
    });

    return list.map((l: any) => {
      const activeCycle = l.ciclosProducao?.[0];
      return {
        id: l.id,
        code: l.codigo,
        furnaceId: activeCycle?.fornoId ?? null,
        furnaceName: activeCycle?.forno?.nome ?? null,
        woodType: l.tipoMadeira,
        woodOrigin: l.origemMadeira ?? "",
        supplier: l.fornecedor ?? "",
        entryDate: l.dataEntrada ? new Date(l.dataEntrada).toISOString().split("T")[0] : "",
        volumeM3: Number(l.volumeM3),
        initialWeightKg: Number(l.pesoInicialKg),
        moisture: Number(l.umidade),
        finalWeightKg: l.pesoFinalKg ? Number(l.pesoFinalKg) : null,
        yieldPercentage: l.rendimentoPercentual ? Number(l.rendimentoPercentual) : null,
        status: PRISMA_TO_LOT_STATUS[l.status as StatusLote] ?? "available",
        progressPercentage: Number(l.percentualProgresso),
        startedAt: l.iniciadoEm ? new Date(l.iniciadoEm).toISOString() : null,
        estimatedEndAt: l.previsaoFim ? new Date(l.previsaoFim).toISOString() : null,
        completedAt: l.finalizadoEm ? new Date(l.finalizadoEm).toISOString() : null,
        operatorName: null,
        notes: l.observacoes ?? "",
        createdAt: new Date(l.criadoEm).toISOString(),
      };
    });
  } catch (error) {
    console.error("Erro ao buscar lotes no banco:", error);
    return [];
  }
}

export async function createLotAction(lot: Lot): Promise<{ success: boolean; lot?: Lot; error?: string }> {
  try {
    const defaultUnitRes = await getOrCreateDefaultUnit();
    const unitId = defaultUnitRes.unit?.id;
    if (!unitId) throw new Error("Unidade padrão não encontrada");

    const created = await prisma.loteMadeira.create({
      data: {
        id: lot.id.startsWith("lote_") ? undefined : lot.id,
        unidadeId: unitId,
        codigo: lot.code,
        tipoMadeira: lot.woodType,
        origemMadeira: lot.woodOrigin,
        fornecedor: lot.supplier,
        dataEntrada: lot.entryDate ? new Date(lot.entryDate) : new Date(),
        volumeM3: lot.volumeM3,
        pesoInicialKg: lot.initialWeightKg,
        umidade: lot.moisture,
        pesoFinalKg: lot.finalWeightKg ?? null,
        rendimentoPercentual: lot.yieldPercentage ?? null,
        status: LOT_STATUS_TO_PRISMA[lot.status] ?? "DISPONIVEL",
        percentualProgresso: lot.progressPercentage,
        iniciadoEm: lot.startedAt ? new Date(lot.startedAt) : null,
        previsaoFim: lot.estimatedEndAt ? new Date(lot.estimatedEndAt) : null,
        finalizadoEm: lot.completedAt ? new Date(lot.completedAt) : null,
        observacoes: lot.notes,
      },
    });

    return {
      success: true,
      lot: {
        ...lot,
        id: created.id,
      },
    };
  } catch (error) {
    console.error("Erro ao criar lote no banco:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao salvar lote",
    };
  }
}

export async function updateLotAction(id: string, patch: Partial<Lot>): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.loteMadeira.update({
      where: { id },
      data: {
        codigo: patch.code,
        tipoMadeira: patch.woodType,
        origemMadeira: patch.woodOrigin,
        fornecedor: patch.supplier,
        volumeM3: patch.volumeM3 !== undefined ? patch.volumeM3 : undefined,
        pesoInicialKg: patch.initialWeightKg !== undefined ? patch.initialWeightKg : undefined,
        umidade: patch.moisture !== undefined ? patch.moisture : undefined,
        pesoFinalKg: patch.finalWeightKg !== undefined ? patch.finalWeightKg : undefined,
        rendimentoPercentual: patch.yieldPercentage !== undefined ? patch.yieldPercentage : undefined,
        status: patch.status ? LOT_STATUS_TO_PRISMA[patch.status] : undefined,
        percentualProgresso: patch.progressPercentage !== undefined ? patch.progressPercentage : undefined,
        iniciadoEm: patch.startedAt ? new Date(patch.startedAt) : undefined,
        previsaoFim: patch.estimatedEndAt ? new Date(patch.estimatedEndAt) : undefined,
        finalizadoEm: patch.completedAt ? new Date(patch.completedAt) : undefined,
        observacoes: patch.notes,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar lote ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao atualizar" };
  }
}

export async function deleteLotAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.loteMadeira.delete({
      where: { id },
    });
    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir lote ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao excluir" };
  }
}
