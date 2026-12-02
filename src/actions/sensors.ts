"use server";

import { prisma } from "@/lib/prisma";
import type { Sensor, SensorStatus } from "@/types/sensor";
import { getSession } from "@/lib/session";

export async function getSensorsAction(): Promise<Sensor[]> {
  try {
    const list = await prisma.sensor.findMany({
      where: { deletadoEm: null },
      orderBy: { criadoEm: "desc" },
    });

    return list.map((s: any) => {
      let notes = s.observacoes ?? "";
      let meta: any = {};
      if (notes.startsWith("{")) {
        try {
          const parsed = JSON.parse(notes);
          notes = parsed.notes ?? "";
          meta = parsed.meta ?? {};
        } catch {}
      }

      return {
        id: s.id,
        name: s.nome,
        code: s.codigo,
        type: s.tipo ?? "Temperatura",
        manufacturer: s.fabricante ?? "",
        model: s.modelo ?? "",
        serialNumber: s.numeroSerie ?? "",
        unit: s.unidadeMedida,
        maxTemperature: s.temperaturaMaxima !== null && s.temperaturaMaxima !== undefined ? Number(s.temperaturaMaxima) : null,
        precision: s.precisao ?? "±1°C",
        status: (s.status as SensorStatus) ?? "active",
        notes,
        furnaceId: s.fornoId,
        lastReading: s.ultimaLeitura ? Number(s.ultimaLeitura) : null,
        lastCommunication: s.ultimaComunicacao?.toISOString() ?? null,
        createdAt: s.criadoEm.toISOString(),

        // Metrologia & Calibração
        tempOffset: meta.tempOffset !== undefined ? Number(meta.tempOffset) : 0,
        calibrationDueDate: meta.calibrationDueDate,
        calibrationCertificate: meta.calibrationCertificate,
      };
    });
  } catch (error) {
    console.error("Erro ao buscar sensores no banco:", error);
    return [];
  }
}

export async function createSensorAction(sensor: Sensor): Promise<{ success: boolean; sensor?: Sensor; error?: string }> {
  try {
    const session = await getSession();
    const role = session?.role?.toLowerCase();
    if (session && role && !["admin", "engenheiro"].includes(role)) {
      return { success: false, error: "Apenas Engenheiros e Administradores podem cadastrar novos sensores." };
    }
    const meta = {
      tempOffset: sensor.tempOffset ?? 0,
      calibrationDueDate: sensor.calibrationDueDate,
      calibrationCertificate: sensor.calibrationCertificate,
    };
    const serializedNotes = JSON.stringify({ notes: sensor.notes, meta });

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
        temperaturaMaxima: sensor.maxTemperature ?? null,
        precisao: sensor.precision,
        status: sensor.status,
        observacoes: serializedNotes,
        ultimaLeitura: sensor.lastReading ?? null,
        ultimaComunicacao: sensor.lastCommunication ? new Date(sensor.lastCommunication) : null,
      },
    });

    return {
      success: true,
      sensor: {
        ...sensor,
        id: created.id,
        maxTemperature: created.temperaturaMaxima !== null && created.temperaturaMaxima !== undefined ? Number(created.temperaturaMaxima) : null,
        tempOffset: meta.tempOffset,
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
    let serializedNotes: string | undefined = undefined;
    if (
      patch.notes !== undefined ||
      patch.tempOffset !== undefined ||
      patch.calibrationDueDate !== undefined ||
      patch.calibrationCertificate !== undefined
    ) {
      const current = await prisma.sensor.findUnique({ where: { id } });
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
        ...(patch.tempOffset !== undefined && { tempOffset: patch.tempOffset }),
        ...(patch.calibrationDueDate !== undefined && { calibrationDueDate: patch.calibrationDueDate }),
        ...(patch.calibrationCertificate !== undefined && { calibrationCertificate: patch.calibrationCertificate }),
      };
      serializedNotes = JSON.stringify({
        notes: patch.notes !== undefined ? patch.notes : existingNotes,
        meta: mergedMeta,
      });
    }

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
        temperaturaMaxima: patch.maxTemperature !== undefined ? patch.maxTemperature : undefined,
        precisao: patch.precision,
        status: patch.status,
        observacoes: serializedNotes,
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

export async function calibrateSensorAction(
  id: string,
  calibration: { offset: number; certificate: string; dueDate: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    return await updateSensorAction(id, {
      tempOffset: calibration.offset,
      calibrationCertificate: calibration.certificate,
      calibrationDueDate: calibration.dueDate,
      status: "active",
    });
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Erro ao calibrar sensor" };
  }
}

export async function deleteSensorAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    const role = session?.role?.toLowerCase();
    if (session && role && !["admin", "engenheiro"].includes(role)) {
      return { success: false, error: "Apenas Engenheiros e Administradores podem excluir sensores." };
    }
    await prisma.sensor.update({
      where: { id },
      data: { deletadoEm: new Date() },
    });
    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir sensor ${id}:`, error);
    return { success: false, error: error instanceof Error ? error.message : "Erro ao excluir" };
  }
}

export async function checkSensorHeartbeatsAction(): Promise<{
  checked: number;
  offlineCount: number;
}> {
  try {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const offlineSensors = await prisma.sensor.findMany({
      where: {
        deletadoEm: null,
        status: "active",
        OR: [
          { ultimaComunicacao: { lt: fiveMinutesAgo } },
          { ultimaComunicacao: null },
        ],
      },
    });

    for (const sensor of offlineSensors) {
      await prisma.sensor.update({
        where: { id: sensor.id },
        data: { status: "inactive" },
      });

      if (sensor.fornoId) {
        await prisma.forno.update({
          where: { id: sensor.fornoId },
          data: { sensorOnline: false },
        });
      }
    }

    return { checked: offlineSensors.length, offlineCount: offlineSensors.length };
  } catch (error) {
    console.error("Erro ao verificar heartbeats de sensores:", error);
    return { checked: 0, offlineCount: 0 };
  }
}

