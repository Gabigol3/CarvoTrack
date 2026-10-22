import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let active = true;

      req.signal.addEventListener("abort", () => {
        active = false;
        try {
          controller.close();
        } catch {}
      });

      const sendUpdate = async () => {
        if (!active) return;
        try {
          const furnaces = await prisma.forno.findMany({
            where: { deletadoEm: null },
            select: {
              id: true,
              nome: true,
              codigo: true,
              status: true,
              temperaturaAtual: true,
              temperaturaAlvo: true,
              percentualProgresso: true,
              etapaAtual: true,
              sensorOnline: true,
              ultimaAtualizacaoSensor: true,
            },
            orderBy: { codigo: "asc" },
          });

          const payload = {
            timestamp: new Date().toISOString(),
            furnaces: furnaces.map((f: any) => ({
              id: f.id,
              name: f.nome,
              code: f.codigo,
              status: f.status,
              currentTemperature: f.temperaturaAtual ? Number(f.temperaturaAtual) : null,
              targetTemperature: f.temperaturaAlvo ? Number(f.temperaturaAlvo) : 450,
              progressPercentage: Number(f.percentualProgresso),
              currentStage: f.etapaAtual,
              sensorOnline: Boolean(f.sensorOnline),
              lastUpdate: f.ultimaAtualizacaoSensor?.toISOString() ?? null,
            })),
          };

          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch (e) {
          console.warn("Erro no stream SSE:", e);
        }
      };

      // Envia imediatamente
      await sendUpdate();

      // Envia a cada 4 segundos
      const interval = setInterval(async () => {
        if (!active) {
          clearInterval(interval);
          return;
        }
        await sendUpdate();
      }, 4000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
