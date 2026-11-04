"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export interface CompanyDTO {
  id: string;
  name: string;
  corporateName: string;
  cnpj: string;
  unitsCount: number;
  usersCount: number;
  createdAt: string;
}

export interface UnitDetailDTO {
  id: string;
  companyId: string;
  companyName: string;
  name: string;
  code: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  active: boolean;
  furnacesCount: number;
  usersCount: number;
  createdAt: string;
}

/**
 * Busca todas as empresas ativas com contagem de unidades e usuários.
 */
export async function getCompaniesAction(): Promise<CompanyDTO[]> {
  try {
    const list = await prisma.empresa.findMany({
      where: { deletadoEm: null },
      include: {
        unidades: {
          where: { deletadoEm: null },
          include: {
            usuarios: { where: { deletadoEm: null } },
          },
        },
      },
      orderBy: { criadoEm: "asc" },
    });

    return list.map((c) => {
      const unitsCount = c.unidades.length;
      const usersCount = c.unidades.reduce((acc, u) => acc + u.usuarios.length, 0);
      return {
        id: c.id,
        name: c.nome,
        corporateName: c.razaoSocial || c.nome,
        cnpj: c.cnpj || "NÃO INFORMADO",
        unitsCount,
        usersCount,
        createdAt: new Date(c.criadoEm).toLocaleDateString("pt-BR"),
      };
    });
  } catch (error) {
    console.error("Erro ao buscar empresas:", error);
    return [];
  }
}

/**
 * Cadastra uma nova empresa no PostgreSQL.
 */
export async function createCompanyAction(data: {
  name: string;
  corporateName?: string;
  cnpj?: string;
}): Promise<{ success: boolean; company?: CompanyDTO; error?: string }> {
  try {
    const session = await getSession();
    if (!session || session.role?.toLowerCase() !== "admin") {
      return { success: false, error: "Acesso Negado: Apenas Administradores (ADMIN) podem cadastrar empresas." };
    }

    if (!data.name.trim()) {
      return { success: false, error: "O nome da empresa é obrigatório." };
    }

    const created = await prisma.empresa.create({
      data: {
        nome: data.name.trim(),
        razaoSocial: data.corporateName?.trim() || data.name.trim(),
        cnpj: data.cnpj?.trim() || null,
      },
    });

    return {
      success: true,
      company: {
        id: created.id,
        name: created.nome,
        corporateName: created.razaoSocial || created.nome,
        cnpj: created.cnpj || "NÃO INFORMADO",
        unitsCount: 0,
        usersCount: 0,
        createdAt: new Date(created.criadoEm).toLocaleDateString("pt-BR"),
      },
    };
  } catch (error: any) {
    console.error("Erro ao criar empresa:", error);
    if (error?.code === "P2002") {
      return { success: false, error: "Já existe uma empresa cadastrada com este CNPJ." };
    }
    return { success: false, error: "Erro ao salvar empresa no banco de dados." };
  }
}

/**
 * Atualiza dados cadastrais de uma empresa.
 */
export async function updateCompanyAction(
  id: string,
  data: { name?: string; corporateName?: string; cnpj?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (session && !["admin", "gestor"].includes(session.role?.toLowerCase())) {
      return { success: false, error: "Permissão insuficiente para alterar dados da empresa." };
    }

    await prisma.empresa.update({
      where: { id },
      data: {
        nome: data.name ? data.name.trim() : undefined,
        razaoSocial: data.corporateName ? data.corporateName.trim() : undefined,
        cnpj: data.cnpj ? data.cnpj.trim() : undefined,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar empresa ${id}:`, error);
    return { success: false, error: "Erro ao atualizar empresa." };
  }
}

/**
 * Soft delete de uma empresa.
 */
export async function deleteCompanyAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session || session.role?.toLowerCase() !== "admin") {
      return { success: false, error: "Acesso Negado: Apenas Administradores (ADMIN) podem excluir empresas." };
    }

    await prisma.empresa.update({
      where: { id },
      data: { deletadoEm: new Date() },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir empresa ${id}:`, error);
    return { success: false, error: "Erro ao excluir empresa." };
  }
}

/**
 * Busca todas as unidades fabris ativas.
 */
export async function getUnitsAction(companyId?: string): Promise<UnitDetailDTO[]> {
  try {
    const list = await (prisma.unidade as any).findMany({
      where: {
        deletadoEm: null,
        empresaId: companyId ? companyId : undefined,
      },
      include: {
        empresa: true,
        fornos: { where: { deletadoEm: null } },
        usuarios: { where: { deletadoEm: null } },
      },
      orderBy: { criadoEm: "asc" },
    });

    return list.map((u: any) => ({
      id: u.id,
      companyId: u.empresaId,
      companyName: u.empresa?.nome || "CarvoTrack Bioenergia",
      name: u.nome,
      code: u.codigo,
      city: u.cidade || "Não informada",
      state: u.estado || "MG",
      latitude: u.latitude ? Number(u.latitude) : null,
      longitude: u.longitude ? Number(u.longitude) : null,
      active: u.ativo,
      furnacesCount: u.fornos?.length || 0,
      usersCount: u.usuarios?.length || 0,
      createdAt: new Date(u.criadoEm).toLocaleDateString("pt-BR"),
    }));
  } catch (error) {
    console.error("Erro ao buscar unidades fabris:", error);
    return [];
  }
}

/**
 * Cadastra uma nova unidade fabril vinculada a uma empresa.
 */
export async function createUnitAction(data: {
  companyId: string;
  name: string;
  code: string;
  city?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
}): Promise<{ success: boolean; unit?: UnitDetailDTO; error?: string }> {
  try {
    const session = await getSession();
    if (session && !["admin", "gestor"].includes(session.role?.toLowerCase())) {
      return { success: false, error: "Permissão insuficiente para cadastrar unidades fabris." };
    }

    if (!data.name.trim() || !data.code.trim()) {
      return { success: false, error: "Nome e código da unidade são obrigatórios." };
    }

    const created = await (prisma.unidade as any).create({
      data: {
        empresaId: data.companyId,
        nome: data.name.trim(),
        codigo: data.code.trim().toUpperCase(),
        cidade: data.city?.trim() || null,
        estado: data.state?.trim().toUpperCase() || null,
        latitude: data.latitude || null,
        longitude: data.longitude || null,
        ativo: true,
      },
      include: { empresa: true },
    });

    return {
      success: true,
      unit: {
        id: created.id,
        companyId: created.empresaId,
        companyName: created.empresa?.nome || "CarvoTrack Bioenergia",
        name: created.nome,
        code: created.codigo,
        city: created.cidade || "Não informada",
        state: created.estado || "MG",
        latitude: created.latitude,
        longitude: created.longitude,
        active: created.ativo,
        furnacesCount: 0,
        usersCount: 0,
        createdAt: new Date(created.criadoEm).toLocaleDateString("pt-BR"),
      },
    };
  } catch (error: any) {
    console.error("Erro ao criar unidade:", error);
    if (error?.code === "P2002") {
      return { success: false, error: `O código de unidade "${data.code}" já está em uso.` };
    }
    return { success: false, error: "Erro ao salvar unidade industrial no banco." };
  }
}

/**
 * Atualiza dados de uma unidade fabril.
 */
export async function updateUnitAction(
  id: string,
  data: {
    name?: string;
    code?: string;
    city?: string;
    state?: string;
    latitude?: number;
    longitude?: number;
    active?: boolean;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (session && !["admin", "gestor"].includes(session.role?.toLowerCase())) {
      return { success: false, error: "Permissão insuficiente para alterar unidades fabris." };
    }

    await (prisma.unidade as any).update({
      where: { id },
      data: {
        nome: data.name ? data.name.trim() : undefined,
        codigo: data.code ? data.code.trim().toUpperCase() : undefined,
        cidade: data.city ? data.city.trim() : undefined,
        estado: data.state ? data.state.trim().toUpperCase() : undefined,
        latitude: data.latitude !== undefined ? data.latitude : undefined,
        longitude: data.longitude !== undefined ? data.longitude : undefined,
        ativo: data.active !== undefined ? data.active : undefined,
      },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao atualizar unidade ${id}:`, error);
    return { success: false, error: "Erro ao atualizar unidade." };
  }
}

/**
 * Soft delete de uma unidade fabril.
 */
export async function deleteUnitAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (session && session.role?.toLowerCase() !== "admin") {
      return { success: false, error: "Apenas Administradores podem desativar unidades fabris." };
    }

    await prisma.unidade.update({
      where: { id },
      data: { deletadoEm: new Date(), ativo: false },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir unidade ${id}:`, error);
    return { success: false, error: "Erro ao excluir unidade industrial." };
  }
}
