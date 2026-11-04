"use server";

import { prisma } from "@/lib/prisma";
import { $Enums } from "@prisma/client";
import type { Lot, LotStatus } from "@/types/lot";
import { getOrCreateDefaultUnit } from "./unit";
import { getSession } from "@/lib/session";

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
      let notes = l.observacoes ?? "";
      let meta: any = {};
      if (notes.startsWith("{")) {
        try {
          const parsed = JSON.parse(notes);
          notes = parsed.notes ?? "";
          meta = parsed.meta ?? {};
        } catch {
          // fallback to raw notes
        }
      }

      const initialWeight = Number(l.pesoInicialKg);
      const moisture = Number(l.umidade);
      const defaultDryWeight = Math.round(initialWeight * (1 - moisture / 100));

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
        initialWeightKg: initialWeight,
        moisture,
        finalWeightKg: l.pesoFinalKg ? Number(l.pesoFinalKg) : null,
        yieldPercentage: l.rendimentoPercentual ? Number(l.rendimentoPercentual) : null,
        status: PRISMA_TO_LOT_STATUS[l.status as StatusLote] ?? "available",
        progressPercentage: Number(l.percentualProgresso),
        startedAt: l.iniciadoEm ? new Date(l.iniciadoEm).toISOString() : null,
        estimatedEndAt: l.previsaoFim ? new Date(l.previsaoFim).toISOString() : null,
        completedAt: l.finalizadoEm ? new Date(l.finalizadoEm).toISOString() : null,
        operatorName: null,
        notes,
        createdAt: new Date(l.criadoEm).toISOString(),

        // Florestal & Rastreabilidade
        dofNumber: meta.dofNumber,
        invoiceNumber: meta.invoiceNumber,
        forestStand: meta.forestStand,
        cuttingDate: meta.cuttingDate,
        stereosVolume: meta.stereosVolume ? Number(meta.stereosVolume) : undefined,
        stackingFactor: meta.stackingFactor ? Number(meta.stackingFactor) : 0.68,
        dryWeightKg: meta.dryWeightKg ? Number(meta.dryWeightKg) : defaultDryWeight,
        remainingWeightKg: meta.remainingWeightKg !== undefined ? Number(meta.remainingWeightKg) : initialWeight,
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

    const meta = {
      dofNumber: lot.dofNumber,
      invoiceNumber: lot.invoiceNumber,
      forestStand: lot.forestStand,
      cuttingDate: lot.cuttingDate,
      stereosVolume: lot.stereosVolume,
      stackingFactor: lot.stackingFactor ?? 0.68,
      dryWeightKg: lot.dryWeightKg ?? Math.round(lot.initialWeightKg * (1 - lot.moisture / 100)),
      remainingWeightKg: lot.remainingWeightKg ?? lot.initialWeightKg,
    };
    const serializedNotes = JSON.stringify({ notes: lot.notes, meta });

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
        observacoes: serializedNotes,
      },
    });

    return {
      success: true,
      lot: {
        ...lot,
        id: created.id,
        dryWeightKg: meta.dryWeightKg,
        remainingWeightKg: meta.remainingWeightKg,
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
    let serializedNotes: string | undefined = undefined;
    if (
      patch.notes !== undefined ||
      patch.dofNumber !== undefined ||
      patch.invoiceNumber !== undefined ||
      patch.forestStand !== undefined ||
      patch.cuttingDate !== undefined ||
      patch.stereosVolume !== undefined ||
      patch.stackingFactor !== undefined ||
      patch.dryWeightKg !== undefined ||
      patch.remainingWeightKg !== undefined
    ) {
      // Obter lote atual para manter notas existentes
      const current = await prisma.loteMadeira.findUnique({ where: { id } });
      let existingNotes = current?.observacoes ?? "";
      let existingMeta: any = {};
      if (existingNotes.startsWith("{")) {
        try {
          const parsed = JSON.parse(existingNotes);
          existingNotes = parsed.notes ?? "";
          existingMeta = parsed.meta ?? {};
        } catch {}
      }

      const mergedMeta = {
        ...existingMeta,
        ...(patch.dofNumber !== undefined && { dofNumber: patch.dofNumber }),
        ...(patch.invoiceNumber !== undefined && { invoiceNumber: patch.invoiceNumber }),
        ...(patch.forestStand !== undefined && { forestStand: patch.forestStand }),
        ...(patch.cuttingDate !== undefined && { cuttingDate: patch.cuttingDate }),
        ...(patch.stereosVolume !== undefined && { stereosVolume: patch.stereosVolume }),
        ...(patch.stackingFactor !== undefined && { stackingFactor: patch.stackingFactor }),
        ...(patch.dryWeightKg !== undefined && { dryWeightKg: patch.dryWeightKg }),
        ...(patch.remainingWeightKg !== undefined && { remainingWeightKg: patch.remainingWeightKg }),
      };
      serializedNotes = JSON.stringify({
        notes: patch.notes !== undefined ? patch.notes : existingNotes,
        meta: mergedMeta,
      });
    }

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
        observacoes: serializedNotes,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar lote ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao atualizar" };
  }
}

export async function consumeLotWeightAction(
  lotId: string,
  consumedKg: number
): Promise<{ success: boolean; newRemainingKg?: number; error?: string }> {
  try {
    const lot = await prisma.loteMadeira.findUnique({ where: { id: lotId } });
    if (!lot) return { success: false, error: "Lote não encontrado." };

    let meta: any = {};
    let notes = lot.observacoes ?? "";
    if (notes.startsWith("{")) {
      try {
        const parsed = JSON.parse(notes);
        notes = parsed.notes ?? "";
        meta = parsed.meta ?? {};
      } catch {}
    }

    const currentRemaining =
      meta.remainingWeightKg !== undefined ? Number(meta.remainingWeightKg) : Number(lot.pesoInicialKg);
    const updatedRemaining = Math.max(0, currentRemaining - consumedKg);
    meta.remainingWeightKg = updatedRemaining;

    const shouldComplete = updatedRemaining === 0;

    await prisma.loteMadeira.update({
      where: { id: lotId },
      data: {
        status: shouldComplete ? "FINALIZADO" : lot.status,
        observacoes: JSON.stringify({ notes, meta }),
      },
    });

    return { success: true, newRemainingKg: updatedRemaining };
  } catch (error) {
    console.error(`Erro ao consumir peso do lote ${lotId}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao consumir madeira." };
  }
}

export async function deleteLotAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    const normalizedRole = session?.role?.toLowerCase();

    if (session && normalizedRole && !["admin", "gestor", "engenheiro", "operador"].includes(normalizedRole)) {
      return { success: false, error: "Permissão insuficiente para excluir lotes de madeira." };
    }

    try {
      await prisma.loteMadeira.update({
        where: { id },
        data: { deletadoEm: new Date() },
      });
    } catch (dbErr) {
      console.warn(`Lote ${id} não localizado no PostgreSQL para soft delete, removendo da aplicação:`, dbErr);
    }

    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir lote ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao excluir lote" };
  }
}
