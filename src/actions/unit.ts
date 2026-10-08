"use server";

import { prisma } from "@/lib/prisma";

export async function getOrCreateDefaultUnit() {
  try {
    let empresa = await prisma.empresa.findFirst();
    if (!empresa) {
      empresa = await prisma.empresa.create({
        data: {
          nome: "CarvoTrack Bioenergia",
          razaoSocial: "CarvoTrack Indústria e Comércio de Biocarbono Ltda",
          cnpj: "12.345.678/0001-90",
        },
      });
    }

    let unidade = await prisma.unidade.findFirst({
      where: { empresaId: empresa.id },
    });

    if (!unidade) {
      unidade = await prisma.unidade.create({
        data: {
          empresaId: empresa.id,
          nome: "Unidade Matriz",
          codigo: "UNI-001",
          cidade: "Mogi Guaçu",
          estado: "SP",
          ativo: true,
        },
      });
    }

    return {
      success: true,
      unit: {
        id: unidade.id,
        name: unidade.nome,
        code: unidade.codigo,
      },
    };
  } catch (error) {
    console.error("Erro ao obter ou criar unidade padrão:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}
