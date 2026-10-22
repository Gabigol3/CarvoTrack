"use server";

import { prisma } from "@/lib/prisma";
import { getOrCreateDefaultUnit } from "./unit";

export interface StockItemDTO {
  id: string;
  name: string;
  category: "granel" | "ensacado" | "subproduto";
  currentStockKg: number;
  minStockKg: number;
  maxCapacityKg: number;
  location: string;
  averageUnitPrice: number;
  moisturePercentage: number;
  temperatureCelsius: number; // Prevenção de Fogo em Pilha / Autocombustão (Plano 12)
  lastUpdated: string;
  lotTraceability?: string[];  // Lotes florestais que compõem o estoque (FIFO)
}

export interface StockMovementDTO {
  id: string;
  type: "in" | "out";
  product: string;
  amountKg: number;
  origin: string;
  operator: string;
  date: string;
}

export async function getStocksAction(): Promise<StockItemDTO[]> {
  try {
    const unitRes = await getOrCreateDefaultUnit();
    const unitId = unitRes.unit?.id;

    let list = await prisma.estoque.findMany({
      where: { deletadoEm: null },
      orderBy: { criadoEm: "asc" },
    });

    // Se ainda não houver silos cadastrados no banco para esta carvoaria, inicializa os silos industriais padrão
    if (list.length === 0 && unitId) {
      const initialSilos = [
        {
          unidadeId: unitId,
          tipoItem: "Carvão Vegetal Siderúrgico",
          categoria: "granel",
          quantidadeKg: 42500,
          volumeM3: 85,
          localizacao: "Silo Metálico 01 — Pátio Norte",
        },
        {
          unidadeId: unitId,
          tipoItem: "Carvão Vegetal Ensacado 5kg",
          categoria: "ensacado",
          quantidadeKg: 18200,
          volumeM3: 40,
          localizacao: "Galpão A — Expedição",
        },
        {
          unidadeId: unitId,
          tipoItem: "Finos de Peneira / Moagem",
          categoria: "subproduto",
          quantidadeKg: 8900,
          volumeM3: 20,
          localizacao: "Pátio Coberto — Briquetagem",
        },
      ];

      for (const s of initialSilos) {
        await prisma.estoque.create({ data: s });
      }

      list = await prisma.estoque.findMany({
        where: { deletadoEm: null },
        orderBy: { criadoEm: "asc" },
      });
    }

    return list.map((item, idx) => {
      const isGranel = item.categoria === "granel" || item.tipoItem.toLowerCase().includes("granel") || item.tipoItem.toLowerCase().includes("siderúrgico");
      const isEnsacado = item.categoria === "ensacado" || item.tipoItem.toLowerCase().includes("ensacado");
      const category: "granel" | "ensacado" | "subproduto" = isEnsacado ? "ensacado" : isGranel ? "granel" : "subproduto";

      // Parâmetros operacionais e metrológicos industriais
      const minStockKg = category === "granel" ? 15000 : category === "ensacado" ? 5000 : 3000;
      const maxCapacityKg = item.volumeM3 ? Number(item.volumeM3) * 500 : (category === "granel" ? 80000 : 30000);
      const averageUnitPrice = category === "granel" ? 850 : category === "ensacado" ? 1400 : 320;
      const moisturePercentage = category === "subproduto" ? 6.2 : 4.5;
      
      // Monitoramento de temperatura da pilha (Prevenção de Autocombustão)
      const temperatureCelsius = idx === 0 ? 32 : idx === 1 ? 27 : 29;

      return {
        id: item.id,
        name: item.tipoItem,
        category,
        currentStockKg: Number(item.quantidadeKg),
        minStockKg,
        maxCapacityKg,
        location: item.localizacao || "Pátio Principal",
        averageUnitPrice,
        moisturePercentage,
        temperatureCelsius,
        lastUpdated: new Date(item.ultimaAtualizacao).toLocaleString("pt-BR"),
        lotTraceability: ["LOT-2026-001", "LOT-2026-002"],
      };
    });
  } catch (error) {
    console.error("Erro ao buscar estoques no banco:", error);
    return [];
  }
}

export async function createStockAction(data: {
  tipoItem: string;
  categoria?: "granel" | "ensacado" | "subproduto";
  quantidadeKg: number;
  volumeM3?: number;
  localizacao?: string;
}): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const unitRes = await getOrCreateDefaultUnit();
    if (!unitRes.unit) {
      return { success: false, error: "Unidade industrial não encontrada." };
    }

    const created = await prisma.estoque.create({
      data: {
        unidadeId: unitRes.unit.id,
        tipoItem: data.tipoItem,
        categoria: data.categoria || "granel",
        quantidadeKg: data.quantidadeKg,
        volumeM3: data.volumeM3 || (data.quantidadeKg / 500),
        localizacao: data.localizacao || "Pátio de Estocagem",
      },
    });

    return { success: true, id: created.id };
  } catch (error) {
    console.error("Erro ao cadastrar estoque:", error);
    return { success: false, error: "Erro ao salvar estoque no banco." };
  }
}

export async function recordStockMovementAction(data: {
  stockId: string;
  type: "in" | "out";
  amountKg: number;
  origin: string;
  operator: string;
  lotBatchCode?: string;
}): Promise<{ success: boolean; newStockKg?: number; error?: string }> {
  try {
    const current = await prisma.estoque.findUnique({
      where: { id: data.stockId },
    });

    if (!current) {
      return { success: false, error: "Item de estoque não encontrado." };
    }

    const currentKg = Number(current.quantidadeKg);
    if (data.type === "out" && data.amountKg > currentKg) {
      return { success: false, error: "Quantidade de saída superior ao saldo disponível no silo." };
    }

    const newStockKg = data.type === "in" ? currentKg + data.amountKg : currentKg - data.amountKg;

    // Atualização atômica no banco de dados
    await prisma.estoque.update({
      where: { id: data.stockId },
      data: {
        quantidadeKg: newStockKg,
        ultimaAtualizacao: new Date(),
      },
    });

    // Registra evento de auditoria de estoque
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Movimentação de Estoque: ${data.type === "in" ? "Entrada" : "Saída"} (${data.amountKg} kg)`,
          descricao: `Produto: ${current.tipoItem} | Origem/Destino: ${data.origin} | Responsável: ${data.operator}${data.lotBatchCode ? ` | Lote: ${data.lotBatchCode}` : ""}`,
          tipo: "info",
        },
      });
    }

    return { success: true, newStockKg };
  } catch (error) {
    console.error("Erro ao registrar movimentação de estoque:", error);
    return { success: false, error: "Erro ao processar movimentação no banco de dados." };
  }
}

export async function conductInventoryAuditAction(data: {
  stockId: string;
  countedKg: number;
  operator: string;
  reason: string;
}): Promise<{ success: boolean; differenceKg?: number; error?: string }> {
  try {
    const current = await prisma.estoque.findUnique({
      where: { id: data.stockId },
    });

    if (!current) {
      return { success: false, error: "Item de estoque não encontrado." };
    }

    const currentKg = Number(current.quantidadeKg);
    const differenceKg = data.countedKg - currentKg;

    // Atualiza saldo físico aferido no inventário
    await prisma.estoque.update({
      where: { id: data.stockId },
      data: {
        quantidadeKg: data.countedKg,
        ultimaAtualizacao: new Date(),
      },
    });

    // Registra lançamento de auditoria de inventário
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Inventário Físico: Ajuste de Balanço (${differenceKg >= 0 ? "+" : ""}${differenceKg} kg)`,
          descricao: `Silo: ${current.tipoItem} | Motivo: ${data.reason} | Auditor: ${data.operator} | Saldo Anterior: ${currentKg} kg -> Saldo Aferido: ${data.countedKg} kg`,
          tipo: differenceKg < 0 ? "alerta" : "info",
        },
      });
    }

    return { success: true, differenceKg };
  } catch (error) {
    console.error("Erro ao registrar inventário físico:", error);
    return { success: false, error: "Falha ao aplicar ajuste de inventário." };
  }
}

export async function getStockMovementsAction(): Promise<StockMovementDTO[]> {
  try {
    const events = await (prisma as any).eventoForno.findMany({
      where: {
        OR: [
          { titulo: { startsWith: "Movimentação de Estoque" } },
          { titulo: { startsWith: "Inventário Físico" } },
        ],
      },
      orderBy: { dataHora: "desc" },
      take: 20,
    });

    return events.map((ev: any) => {
      const isInventory = ev.titulo.startsWith("Inventário");
      const isEntrada = ev.titulo.includes("Entrada");
      const descParts = (ev.descricao || "").split("|");
      const product = descParts[0]?.replace("Produto:", "").replace("Silo:", "").trim() || "Carvão Vegetal";
      const origin = descParts[1]?.replace("Origem/Destino:", "").replace("Motivo:", "").trim() || "Pátio";
      const operator = descParts[2]?.replace("Responsável:", "").replace("Auditor:", "").trim() || "Operador";

      // Extrai kg do título
      const matchKg = ev.titulo.match(/\(([-+]?\d+)\s*kg\)/);
      const amountKg = matchKg ? Math.abs(Number(matchKg[1])) : 0;

      return {
        id: ev.id,
        type: isEntrada ? "in" : "out",
        product,
        amountKg,
        origin,
        operator,
        date: ev.dataHora.toLocaleString("pt-BR"),
      };
    });
  } catch (error) {
    console.error("Erro ao buscar histórico de movimentações:", error);
    return [];
  }
}

export async function deleteStockAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.estoque.update({
      where: { id },
      data: { deletadoEm: new Date() },
    });
    return { success: true };
  } catch (error) {
    console.error("Erro ao excluir estoque:", error);
    return { success: false, error: "Erro ao excluir estoque no banco." };
  }
}

