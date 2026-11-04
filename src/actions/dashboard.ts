"use server";

import { prisma } from "@/lib/prisma";
import type { FurnaceMaintenanceStatus } from "@/types/furnace";

/**
 * Para cada forno ativo, calcula quantas fornadas foram iniciadas desde a última
 * manutenção registrada (eventos "Manutenção: ..." gravados por
 * `recordFurnaceMaintenanceAction`). Alimenta o alerta de vistoria refratária
 * do dashboard sem depender de contadores manuais.
 */
export async function getFurnaceMaintenanceStatusAction(): Promise<FurnaceMaintenanceStatus[]> {
  try {
    const [furnaces, maintenanceEvents, cycles] = await Promise.all([
      prisma.forno.findMany({
        where: { deletadoEm: null },
        select: { id: true },
      }),
      prisma.eventoForno.findMany({
        where: { titulo: { startsWith: "Manutenção:" } },
        select: { fornoId: true, dataHora: true },
        orderBy: { dataHora: "desc" },
      }),
      prisma.cicloProducao.findMany({
        where: { deletadoEm: null },
        select: { fornoId: true, iniciadoEm: true },
      }),
    ]);

    const lastMaintenanceByFurnace = new Map<string, Date>();
    for (const ev of maintenanceEvents) {
      // Ordenado do mais recente ao mais antigo: o primeiro de cada forno é o último.
      if (!lastMaintenanceByFurnace.has(ev.fornoId)) {
        lastMaintenanceByFurnace.set(ev.fornoId, ev.dataHora);
      }
    }

    return furnaces.map((furnace) => {
      const last = lastMaintenanceByFurnace.get(furnace.id) ?? null;
      const batchesSinceMaintenance = cycles.filter(
        (cycle) =>
          cycle.fornoId === furnace.id && (last === null || cycle.iniciadoEm > last)
      ).length;

      return {
        furnaceId: furnace.id,
        lastMaintenanceAt: last ? last.toISOString() : null,
        batchesSinceMaintenance,
      };
    });
  } catch (error) {
    console.error("Erro ao calcular situação de manutenção dos fornos:", error);
    return [];
  }
}
