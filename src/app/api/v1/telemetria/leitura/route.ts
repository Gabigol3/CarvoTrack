import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("x-sensor-token") || req.headers.get("authorization");
    const configuredToken = process.env.SENSOR_API_KEY || "carvotrack_iot_telemetry_secret_token";

    if (authHeader && authHeader.replace("Bearer ", "") !== configuredToken) {
      return NextResponse.json({ error: "Token de telemetria inválido." }, { status: 401 });
    }

    const body = await req.json();
    const { dispositivo_id, leituras } = body;

    if (!Array.isArray(leituras) || leituras.length === 0) {
      return NextResponse.json(
        { error: "Payload inválido. Array 'leituras' com ao menos 1 leitura é obrigatório." },
        { status: 400 }
      );
    }

    let processedCount = 0;
    const errors: string[] = [];

    for (const item of leituras) {
      const { sensor_codigo, temperatura, timestamp } = item;
      if (!sensor_codigo || temperatura === undefined) {
        errors.push(`Leitura inválida sem código ou temperatura.`);
        continue;
      }

      // Buscar sensor cadastrado
      const sensor = await prisma.sensor.findUnique({
        where: { codigo: sensor_codigo },
      });

      if (!sensor) {
        errors.push(`Sensor com código ${sensor_codigo} não encontrado.`);
        continue;
      }

      // Extrair offset metrológico se existir
      let offset = 0;
      if (sensor.observacoes && sensor.observacoes.startsWith("{")) {
        try {
          const parsed = JSON.parse(sensor.observacoes);
          if (parsed.meta?.tempOffset !== undefined) {
            offset = Number(parsed.meta.tempOffset);
          }
        } catch {}
      }

      const calibratedTemp = Number((Number(temperatura) + offset).toFixed(2));
      const readDate = timestamp ? new Date(timestamp) : new Date();

      // 1. Grava medição na tabela analítica
      if (sensor.fornoId) {
        await prisma.medicaoSensor.create({
          data: {
            fornoId: sensor.fornoId,
            sensorId: sensor.id,
            temperatura: calibratedTemp,
            dataHora: readDate,
          },
        });
      }

      // 2. Atualiza status e última leitura do sensor
      await prisma.sensor.update({
        where: { id: sensor.id },
        data: {
          ultimaLeitura: calibratedTemp,
          ultimaComunicacao: readDate,
          status: "active",
        },
      });

      // 3. Atualiza temperatura instantânea do forno vinculado
      if (sensor.fornoId) {
        const maxTemp = sensor.temperaturaMaxima !== null && sensor.temperaturaMaxima !== undefined
          ? Number(sensor.temperaturaMaxima)
          : null;
        const exceededMaxTemp = maxTemp !== null && calibratedTemp > maxTemp;

        await prisma.forno.update({
          where: { id: sensor.fornoId },
          data: {
            temperaturaAtual: calibratedTemp,
            sensorOnline: true,
            ultimaAtualizacaoSensor: readDate,
            ...(exceededMaxTemp && { status: "ALERTA" }),
          },
        });

        if (exceededMaxTemp) {
          await prisma.eventoForno.create({
            data: {
              fornoId: sensor.fornoId,
              titulo: `Alerta de Temperatura Máxima (${sensor.codigo})`,
              descricao: `Leitura de ${calibratedTemp}${sensor.unidadeMedida} ultrapassou o limite máximo configurado de ${maxTemp}${sensor.unidadeMedida}.`,
              tipo: "alerta",
            },
          });
        }
      }

      processedCount++;
    }

    return NextResponse.json({
      success: true,
      dispositivo_id: dispositivo_id || "GATEWAY_DEFAULT",
      processedCount,
      errors: errors.length > 0 ? errors : undefined,
      receivedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Erro na ingestão de telemetria IoT:", error);
    return NextResponse.json(
      { error: "Erro interno no servidor de telemetria.", details: error instanceof Error ? error.message : "Desconhecido" },
      { status: 500 }
    );
  }
}
