"use server";

import { prisma } from "@/lib/prisma";
import type { Sensor, SensorStatus } from "@/types/sensor";

export async function getSensorsAction(): Promise<Sensor[]> {
  try {
    const list = await prisma.sensor.findMany({
      where: { deletadoEm: null },
      orderBy: { criadoEm: "desc" },
    });

    return list.map((s: any) => ({
      id: s.id,
      name: s.nome,
      code: s.codigo,
      type: s.tipo ?? "Temperatura",
      manufacturer: s.fabricante ?? "",
      model: s.modelo ?? "",
      serialNumber: s.numeroSerie ?? "",
      unit: s.unidadeMedida,
      precision: s.precisao ?? "±1°C",
      status: (s.status as SensorStatus) ?? "active",
      notes: s.observacoes ?? "",
      furnaceId: s.fornoId,
      lastReading: s.ultimaLeitura ? Number(s.ultimaLeitura) : null,
      lastCommunication: s.ultimaComunicacao?.toISOString() ?? null,
      createdAt: s.criadoEm.toISOString(),
    }));
  } catch (error) {
    console.error("Erro ao buscar sensores no banco:", error);
    return [];
  }
}

export async function createSensorAction(sensor: Sensor): Promise<{ success: boolean; sensor?: Sensor; error?: string }> {
  try {
    const created = await prisma.sensor.create({
      data: {
        id: sensor.id.startsWith("sensor_") ? undefined : sensor.id,
        fornoId: sensor.furnaceId || null,
        nome: sensor.name,
        codigo: sensor.code,
        tipo: sensor.type,
        fabricante: sensor.manufacturer,
        modelo: sensor.model,
        numeroSerie: sensor.serialNumber || `SN-${Date.now()}`,
        unidadeMedida: sensor.unit || "°C",
        precisao: sensor.precision,
        status: sensor.status,
        observacoes: sensor.notes,
        ultimaLeitura: sensor.lastReading ?? null,
        ultimaComunicacao: sensor.lastCommunication ? new Date(sensor.lastCommunication) : null,
      },
    });

    return {
      success: true,
      sensor: {
        ...sensor,
        id: created.id,
      },
    };
  } catch (error) {
    console.error("Erro ao criar sensor no banco:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao salvar sensor",
    };
  }
}

export async function updateSensorAction(id: string, patch: Partial<Sensor>): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.sensor.update({
      where: { id },
      data: {
        fornoId: patch.furnaceId !== undefined ? patch.furnaceId : undefined,
        nome: patch.name,
        codigo: patch.code,
        tipo: patch.type,
        fabricante: patch.manufacturer,
        modelo: patch.model,
        numeroSerie: patch.serialNumber,
        unidadeMedida: patch.unit,
        precisao: patch.precision,
        status: patch.status,
        observacoes: patch.notes,
        ultimaLeitura: patch.lastReading !== undefined ? patch.lastReading : undefined,
        ultimaComunicacao: patch.lastCommunication ? new Date(patch.lastCommunication) : undefined,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar sensor ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao atualizar" };
  }
}

export async function deleteSensorAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.sensor.delete({
      where: { id },
    });
    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir sensor ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao excluir" };
  }
}
