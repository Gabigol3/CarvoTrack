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

export interface UnitDTO {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  companyName: string;
}

export async function getUnitsAction(): Promise<UnitDTO[]> {
  try {
    await getOrCreateDefaultUnit();
    const list = await prisma.unidade.findMany({
      where: { deletadoEm: null, ativo: true },
      include: { empresa: true },
      orderBy: { nome: "asc" },
    });

    return list.map((u) => ({
      id: u.id,
      name: u.nome,
      code: u.codigo,
      city: u.cidade ?? "",
      state: u.estado ?? "",
      companyName: u.empresa?.nome ?? "CarvoTrack Bioenergia",
    }));
  } catch (error) {
    console.error("Erro ao buscar unidades:", error);
    return [];
  }
}

