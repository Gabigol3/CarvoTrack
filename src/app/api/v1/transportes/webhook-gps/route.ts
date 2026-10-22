import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Endpoint de Webhook para Telemetria e Rastreamento GPS de Frotas
// Compatível com protocolos Teltonika, Sascar, Autotrac e rastreadores 4G
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { placa, lat, lng, velocidade, ignicao, dataHora } = body;

    if (!placa || lat === undefined || lng === undefined) {
      return NextResponse.json(
        { error: "Campos obrigatórios: 'placa', 'lat' e 'lng'." },
        { status: 400 }
      );
    }

    const cleanPlate = placa.replace(/[^A-Za-z0-9]/g, "").toUpperCase();

    // Localiza o transporte ativo com esta placa
    const transport = await prisma.transporte.findFirst({
      where: {
        placaVeiculo: { contains: cleanPlate, mode: "insensitive" },
        status: { in: ["pendente", "em_transito"] },
        deletadoEm: null,
      },
      orderBy: { criadoEm: "desc" },
    });

    if (!transport) {
      return NextResponse.json(
        {
          success: false,
          message: `Nenhum transporte ativo em rota encontrado para a placa ${cleanPlate}.`,
        },
        { status: 404 }
      );
    }

    // Atualiza as coordenadas em tempo real no banco
    const updated = await prisma.transporte.update({
      where: { id: transport.id },
      data: {
        origemLat: Number(lat),
        origemLng: Number(lng),
        status: "em_transito",
        atualizadoEm: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      transportId: updated.id,
      placa: updated.placaVeiculo,
      lat: Number(lat),
      lng: Number(lng),
      velocidade: velocidade || 0,
      ignicao: ignicao ?? true,
      timestamp: dataHora || new Date().toISOString(),
    });
  } catch (error) {
    console.error("Erro no processamento do webhook GPS:", error);
    return NextResponse.json(
      { error: "Erro interno ao processar localização GPS." },
      { status: 500 }
    );
  }
}
