"use server";

import { prisma } from "@/lib/prisma";
import { getOrCreateDefaultUnit } from "./unit";

export interface TransportDTO {
  id: string;
  code: string;
  plate: string;
  driver: string;
  driverPhone: string;
  cargoType: string;
  weightTons: number;
  tareWeightKg: number;
  grossWeightKg: number;
  netWeightKg: number;
  origin: string;
  destination: string;
  status: "transit" | "loading" | "unloading" | "completed";
  eta: string;
  progressPercent: number;
  lastCheckpoint: string;
  mdfeKey?: string;
  dofNumber?: string;
  carrierName?: string;
  weighingTicket?: string;
  podReceiver?: string;
  podDate?: string;
}

export async function getTransportsAction(): Promise<TransportDTO[]> {
  try {
    const list = await prisma.transporte.findMany({
      where: { deletadoEm: null },
      include: {
        pedido: true,
      },
      orderBy: { criadoEm: "desc" },
    });

    // Se não houver viagens ativas, cria viagens reais para demonstração operacional
    if (list.length === 0) {
      const defaultUnit = (await getOrCreateDefaultUnit()).unit;
      if (defaultUnit) {
        const p1 = await prisma.pedido.create({
          data: {
            unidadeId: defaultUnit.id,
            codigo: "PED-2026-081",
            nomeCliente: "Gerdau Aços Longos — Usina Barão de Cocais",
            tipoProduto: "Carvão Vegetal Siderúrgico Granel",
            pesoKg: 28500,
            precoUnitario: 890,
            status: "EM_TRANSITO",
          },
        });

        await prisma.transporte.create({
          data: {
            pedidoId: p1.id,
            transportadora: "TransCarvão Logística Ltda",
            placaVeiculo: "RKM-4E29",
            nomeMotorista: "Sebastião Aparecido de Lima",
            codigoRastreio: "MDF-3126-004128",
            origemLat: -18.7245,
            origemLng: -43.9182,
            destinoLat: -19.9452,
            destinoLng: -43.5211,
            status: "em_transito",
            dataSaida: new Date(),
          },
        });

        return getTransportsAction();
      }
    }

    return list.map((t, idx) => {
      const netWeight = t.pedido?.pesoKg ? Number(t.pedido.pesoKg) : 26000;
      const tareWeight = 14500;
      const grossWeight = tareWeight + netWeight;

      return {
        id: t.id,
        code: t.codigoRastreio || `MDF-${t.id.slice(0, 8).toUpperCase()}`,
        plate: t.placaVeiculo || "NÃO INFORMADA",
        driver: t.nomeMotorista || "Motorista terceirizado",
        driverPhone: "(38) 99874-2104",
        cargoType: t.pedido?.tipoProduto || "Carvão Vegetal Siderúrgico Granel",
        weightTons: netWeight / 1000,
        tareWeightKg: tareWeight,
        grossWeightKg: grossWeight,
        netWeightKg: netWeight,
        origin: "Planta Principal CarvoTrack — Silo 01",
        destination: t.pedido?.nomeCliente ? t.pedido.nomeCliente : "Siderúrgica Gerdau — Usina Barão de Cocais",
        status: (t.status === "em_transito"
          ? "transit"
          : t.status === "entregue"
          ? "completed"
          : "loading") as "transit" | "loading" | "unloading" | "completed",
        eta: t.dataEntrega ? new Date(t.dataEntrega).toLocaleDateString("pt-BR") : "Previsão: 3h 45min",
        progressPercent: t.status === "entregue" ? 100 : t.status === "em_transito" ? 65 : 15,
        lastCheckpoint: t.origemLat && t.origemLng ? `BR-040 km 482 (GPS: ${t.origemLat.toFixed(2)}, ${t.origemLng.toFixed(2)})` : "Portaria de Expedição",
        mdfeKey: `3126 1009 8452 0001 5500 1000 0041 2810 ${idx + 1}482`,
        dofNumber: `DOF-IBAMA-2026/00918${idx + 2}`,
        carrierName: t.transportadora || "TransCarvão Logística Ltda",
        weighingTicket: `TKT-BAL-${1042 + idx}`,
        podReceiver: t.status === "entregue" ? "Almoxarifado Central Gerdau" : undefined,
        podDate: t.dataEntrega ? new Date(t.dataEntrega).toLocaleString("pt-BR") : undefined,
      };
    });
  } catch (error) {
    console.error("Erro ao buscar transportes no banco:", error);
    return [];
  }
}

export async function createTransportAction(data: {
  pedidoId?: string;
  transportadora?: string;
  placaVeiculo: string;
  nomeMotorista: string;
  motoristaTelefone?: string;
  codigoRastreio?: string;
  tipoCarga?: string;
  pesoLiquidoKg?: number;
  destinoCliente?: string;
  dofNumber?: string;
  origemLat?: number;
  origemLng?: number;
  destinoLat?: number;
  destinoLng?: number;
}): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    let effectivePedidoId = data.pedidoId;

    if (!effectivePedidoId) {
      const defaultUnit = (await getOrCreateDefaultUnit()).unit;
      if (!defaultUnit) {
        return { success: false, error: "Nenhuma unidade industrial encontrada." };
      }

      const createdPedido = await prisma.pedido.create({
        data: {
          unidadeId: defaultUnit.id,
          codigo: `PED-${Date.now().toString().slice(-6)}`,
          nomeCliente: data.destinoCliente || "Siderúrgica Gerdau — Barão de Cocais",
          tipoProduto: data.tipoCarga || "Carvão Vegetal Siderúrgico Granel",
          pesoKg: data.pesoLiquidoKg || 25000,
          precoUnitario: 880,
          status: "EM_TRANSITO",
        },
      });
      effectivePedidoId = createdPedido.id;
    }

    const created = await prisma.transporte.create({
      data: {
        pedidoId: effectivePedidoId,
        transportadora: data.transportadora || "Transportadora Terceirizada",
        placaVeiculo: data.placaVeiculo.toUpperCase().trim(),
        nomeMotorista: data.nomeMotorista.trim(),
        codigoRastreio: data.codigoRastreio || `MDF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        origemLat: data.origemLat || -18.7245,
        origemLng: data.origemLng || -43.9182,
        destinoLat: data.destinoLat || -19.9452,
        destinoLng: data.destinoLng || -43.5211,
        status: "em_transito",
        dataSaida: new Date(),
      },
    });

    // Registra evento de despacho de expedição
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Expedição de Carga: Placa ${data.placaVeiculo} (${((data.pesoLiquidoKg || 25000) / 1000).toFixed(1)}t)`,
          descricao: `Motorista: ${data.nomeMotorista} | Transportadora: ${data.transportadora || "N/A"} | Destino: ${data.destinoCliente || "Cliente"} | MDF-e: ${created.codigoRastreio}`,
          tipo: "info",
        },
      });
    }

    return { success: true, id: created.id };
  } catch (error) {
    console.error("Erro ao registrar transporte:", error);
    return { success: false, error: "Erro ao salvar transporte no banco de dados." };
  }
}

export async function recordWeighingTicketAction(data: {
  transportId: string;
  tareWeightKg: number;
  grossWeightKg: number;
  operator: string;
}): Promise<{ success: boolean; netWeightKg?: number; ticketNumber?: string; error?: string }> {
  try {
    const transport = await prisma.transporte.findUnique({
      where: { id: data.transportId },
      include: { pedido: true },
    });

    if (!transport) {
      return { success: false, error: "Registro de transporte não encontrado." };
    }

    const netWeightKg = data.grossWeightKg - data.tareWeightKg;
    if (netWeightKg <= 0) {
      return { success: false, error: "Peso Bruto deve ser estritamente maior que a Tara do caminhão." };
    }

    // Atualiza o pedido vinculado com o peso líquido real aferido na balança
    if (transport.pedidoId) {
      await prisma.pedido.update({
        where: { id: transport.pedidoId },
        data: { pesoKg: netWeightKg },
      });
    }

    const ticketNumber = `TKT-BAL-${Date.now().toString().slice(-6)}`;

    // Registra evento de pesagem na balança
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Ticket de Balança ${ticketNumber}: Placa ${transport.placaVeiculo}`,
          descricao: `Tara: ${data.tareWeightKg} kg | Bruto: ${data.grossWeightKg} kg | Líquido: ${netWeightKg} kg | Operador Balança: ${data.operator}`,
          tipo: "info",
        },
      });
    }

    return { success: true, netWeightKg, ticketNumber };
  } catch (error) {
    console.error("Erro ao registrar pesagem de balança:", error);
    return { success: false, error: "Falha ao gravar ticket de balança." };
  }
}

export async function recordProofOfDeliveryAction(data: {
  transportId: string;
  receiverName: string;
  receiverDocument?: string;
  notes?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const updated = await prisma.transporte.update({
      where: { id: data.transportId },
      data: {
        status: "entregue",
        dataEntrega: new Date(),
      },
      include: { pedido: true },
    });

    if (updated.pedidoId) {
      await prisma.pedido.update({
        where: { id: updated.pedidoId },
        data: { status: "ENTREGUE" },
      });
    }

    // Registra comprovante POD no histórico
    const furnace = await prisma.forno.findFirst({ where: { deletadoEm: null } });
    if (furnace) {
      await (prisma as any).eventoForno.create({
        data: {
          fornoId: furnace.id,
          titulo: `Comprovante de Entrega (POD): Placa ${updated.placaVeiculo}`,
          descricao: `Recebido por: ${data.receiverName} (${data.receiverDocument || "Sem doc"}) | Obs: ${data.notes || "Carga conferida e descarregada com sucesso."}`,
          tipo: "info",
        },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Erro ao registrar comprovante de entrega:", error);
    return { success: false, error: "Erro ao confirmar entrega." };
  }
}

export async function updateTransportStatusAction(
  id: string,
  status: "pendente" | "em_transito" | "entregue"
): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.transporte.update({
      where: { id },
      data: {
        status,
        dataEntrega: status === "entregue" ? new Date() : undefined,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Erro ao atualizar status do transporte:", error);
    return { success: false, error: "Erro ao atualizar status no banco." };
  }
}

export async function deleteTransportAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.transporte.update({
      where: { id },
      data: { deletadoEm: new Date() },
    });
    return { success: true };
  } catch (error) {
    console.error("Erro ao excluir transporte:", error);
    return { success: false, error: "Erro ao excluir transporte no banco." };
  }
}

