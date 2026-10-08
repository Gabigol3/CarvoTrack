"use server";

import { prisma } from "@/lib/prisma";
import { $Enums } from "@prisma/client";
import type { Order, OrderStatus } from "@/types/order";
import { getOrCreateDefaultUnit } from "./unit";

type StatusPedido = $Enums.StatusPedido;

const ORDER_STATUS_TO_PRISMA: Record<OrderStatus, StatusPedido> = {
  pending: "PENDENTE",
  approved: "APROVADO",
  producing: "PRODUZINDO",
  ready: "PRONTO",
  shipping: "EM_TRANSITO",
  delivered: "ENTREGUE",
  cancelled: "CANCELADO",
};

const PRISMA_TO_ORDER_STATUS: Record<StatusPedido, OrderStatus> = {
  PENDENTE: "pending",
  APROVADO: "approved",
  PRODUZINDO: "producing",
  PRONTO: "ready",
  EM_TRANSITO: "shipping",
  ENTREGUE: "delivered",
  CANCELADO: "cancelled",
};

export async function getOrdersAction(): Promise<Order[]> {
  try {
    const list = await prisma.pedido.findMany({
      where: { deletadoEm: null },
      orderBy: { criadoEm: "desc" },
    });

    return list.map((p: any) => ({
      id: p.id,
      code: p.codigo,
      clientName: p.nomeCliente,
      clientContact: p.contatoCliente ?? "",
      productType: p.tipoProduto,
      weightKg: Number(p.pesoKg),
      requestedAt: p.dataSolicitacao ? new Date(p.dataSolicitacao).toISOString().split("T")[0] : "",
      deliveryDeadline: p.prazoEntrega ? new Date(p.prazoEntrega).toISOString().split("T")[0] : "",
      status: PRISMA_TO_ORDER_STATUS[p.status as StatusPedido] ?? "pending",
      unitPrice: Number(p.precoUnitario),
      notes: p.observacoes ?? "",
      createdAt: new Date(p.criadoEm).toISOString(),
    }));
  } catch (error) {
    console.error("Erro ao buscar encomendas no banco:", error);
    return [];
  }
}

export async function createOrderAction(order: Order): Promise<{ success: boolean; order?: Order; error?: string }> {
  try {
    const defaultUnitRes = await getOrCreateDefaultUnit();
    const unitId = defaultUnitRes.unit?.id;
    if (!unitId) throw new Error("Unidade padrão não encontrada");

    const created = await prisma.pedido.create({
      data: {
        id: order.id.startsWith("pedido_") ? undefined : order.id,
        unidadeId: unitId,
        codigo: order.code,
        nomeCliente: order.clientName,
        contatoCliente: order.clientContact,
        tipoProduto: order.productType,
        pesoKg: order.weightKg,
        precoUnitario: order.unitPrice,
        valorTotal: order.weightKg * order.unitPrice,
        dataSolicitacao: order.requestedAt ? new Date(order.requestedAt) : new Date(),
        prazoEntrega: order.deliveryDeadline ? new Date(order.deliveryDeadline) : null,
        status: ORDER_STATUS_TO_PRISMA[order.status] ?? "PENDENTE",
        observacoes: order.notes,
      },
    });

    return {
      success: true,
      order: {
        ...order,
        id: created.id,
      },
    };
  } catch (error) {
    console.error("Erro ao criar encomenda no banco:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao salvar encomenda",
    };
  }
}

export async function updateOrderAction(id: string, patch: Partial<Order>): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.pedido.update({
      where: { id },
      data: {
        codigo: patch.code,
        nomeCliente: patch.clientName,
        contatoCliente: patch.clientContact,
        tipoProduto: patch.productType,
        pesoKg: patch.weightKg !== undefined ? patch.weightKg : undefined,
        precoUnitario: patch.unitPrice !== undefined ? patch.unitPrice : undefined,
        valorTotal:
          patch.weightKg !== undefined && patch.unitPrice !== undefined
            ? patch.weightKg * patch.unitPrice
            : undefined,
        prazoEntrega: patch.deliveryDeadline ? new Date(patch.deliveryDeadline) : undefined,
        status: patch.status ? ORDER_STATUS_TO_PRISMA[patch.status] : undefined,
        observacoes: patch.notes,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar encomenda ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao atualizar" };
  }
}

export async function deleteOrderAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.pedido.delete({
      where: { id },
    });
    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir encomenda ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao excluir" };
  }
}
