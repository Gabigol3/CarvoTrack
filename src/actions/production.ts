"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getOrCreateDefaultUnit } from "./unit";

export interface ShiftHandover {
  id: string;
  shift: string;
  outgoingOperator: string;
  incomingOperator: string;
  notes: string;
  kilnStatusOk: boolean;
  createdAt: string;
}

export async function recordShiftHandoverAction(
  unitId: string,
  data: {
    shift: string;
    outgoingOperator: string;
    incomingOperator: string;
    notes: string;
    kilnStatusOk: boolean;
  }
): Promise<{ success: boolean; handover?: ShiftHandover; error?: string }> {
  try {
    const session = await getSession();
    const effectiveUnit = unitId || (await getOrCreateDefaultUnit()).unit?.id;

    // Registra como evento operacional da unidade/forno
    const furnace = await prisma.forno.findFirst({
      where: { deletadoEm: null },
      orderBy: { criadoEm: "asc" },
    });

    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Passagem de Turno: ${data.shift} (${data.kilnStatusOk ? "Normal" : "Alerta de Vedações"})`,
          descricao: `Sainte: ${data.outgoingOperator} | Entrante: ${data.incomingOperator}. Observações: ${data.notes}`,
          tipo: data.kilnStatusOk ? "info" : "alerta",
        },
      });
    }

    const handover: ShiftHandover = {
      id: `shift_${Date.now()}`,
      shift: data.shift,
      outgoingOperator: data.outgoingOperator,
      incomingOperator: data.incomingOperator,
      notes: data.notes,
      kilnStatusOk: data.kilnStatusOk,
      createdAt: new Date().toISOString(),
    };

    return { success: true, handover };
  } catch (error) {
    console.error("Erro ao registrar passagem de turno:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao registrar turno.",
    };
  }
}

export async function getShiftHandoversAction(): Promise<ShiftHandover[]> {
  try {
    const events = await (prisma as any).eventoForno.findMany({
      where: {
        titulo: { startsWith: "Passagem de Turno" },
      },
      orderBy: { dataHora: "desc" },
      take: 10,
    });

    return events.map((ev: any) => {
      const parts = (ev.descricao || "").split("|");
      const sainte = parts[0]?.replace("Sainte:", "").trim() || "Operador";
      const restante = parts[1]?.split("Observações:") || [];
      const entrante = restante[0]?.replace("Entrante:", "").trim() || "Operador";
      const notes = restante[1]?.trim() || "";

      return {
        id: ev.id,
        shift: ev.titulo.includes("Diurno") ? "Turno Diurno (06h às 18h)" : "Turno Noturno (18h às 06h)",
        outgoingOperator: sainte,
        incomingOperator: entrante,
        notes: notes || ev.descricao,
        kilnStatusOk: ev.tipo !== "alerta",
        createdAt: ev.dataHora.toISOString(),
      };
    });
  } catch (error) {
    console.error("Erro ao buscar histórico de turnos:", error);
    return [];
  }
}

export async function recordBatchDischargeQualityAction(
  lotId: string,
  data: {
    commercialWeightKg: number;
    finesWeightKg: number;
    unburntTicoKg: number;
    notes?: string;
  }
): Promise<{ success: boolean; finalWeightKg?: number; yieldPercentage?: number; error?: string }> {
  try {
    const lot = await prisma.loteMadeira.findUnique({ where: { id: lotId } });
    if (!lot) return { success: false, error: "Lote não encontrado." };

    const totalCharcoal = data.commercialWeightKg + data.finesWeightKg;
    const initialWood = Number(lot.pesoInicialKg);
    const yieldPercentage = initialWood > 0 ? Number(((totalCharcoal / initialWood) * 100).toFixed(2)) : 33.0;

    let meta: any = {};
    let notes = lot.observacoes ?? "";
    if (notes.startsWith("{")) {
      try {
        const parsed = JSON.parse(notes);
        notes = parsed.notes ?? "";
        meta = parsed.meta ?? {};
      } catch {}
    }

    meta.commercialWeightKg = data.commercialWeightKg;
    meta.finesWeightKg = data.finesWeightKg;
    meta.unburntTicoKg = data.unburntTicoKg;

    await prisma.loteMadeira.update({
      where: { id: lotId },
      data: {
        pesoFinalKg: totalCharcoal,
        rendimentoPercentual: yieldPercentage,
        status: "FINALIZADO",
        finalizadoEm: new Date(),
        observacoes: JSON.stringify({ notes: data.notes || notes, meta }),
      },
    });

    return { success: true, finalWeightKg: totalCharcoal, yieldPercentage };
  } catch (error) {
    console.error("Erro ao registrar balanço de massa da fornada:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao registrar qualidade.",
    };
  }
}
