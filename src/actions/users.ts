"use server";

import { prisma } from "@/lib/prisma";
import { $Enums } from "@prisma/client";
import type { User, UserRole } from "@/types/user";
import { getOrCreateDefaultUnit } from "./unit";

type PapelUsuario = $Enums.PapelUsuario;

const ROLE_TO_PRISMA: Record<UserRole, PapelUsuario> = {
  admin: "ADMIN",
  gestor: "GESTOR",
  engenheiro: "ENGENHEIRO",
  operador: "OPERADOR",
  logistica: "LOGISTICA",
  visualizador: "VISUALIZADOR",
};

const PRISMA_TO_ROLE: Record<PapelUsuario, UserRole> = {
  ADMIN: "admin",
  GESTOR: "gestor",
  ENGENHEIRO: "engenheiro",
  OPERADOR: "operador",
  LOGISTICA: "logistica",
  VISUALIZADOR: "visualizador",
};

export async function getUsersAction(): Promise<User[]> {
  try {
    const list = await prisma.usuario.findMany({
      where: { deletadoEm: null },
      include: { unidade: true },
      orderBy: { criadoEm: "asc" },
    });

    return list.map((u: any) => ({
      id: u.id,
      name: u.nome,
      email: u.email,
      role: PRISMA_TO_ROLE[u.papel as PapelUsuario] ?? "operador",
      unitId: u.unidadeId,
      unitName: u.unidade?.nome ?? "Unidade Matriz",
      avatarInitials: u.iniciaisAvatar ?? u.nome.slice(0, 2).toUpperCase(),
      avatarUrl: u.avatarUrl ?? undefined,
      phone: u.telefone ?? undefined,
      age: u.idade ?? undefined,
      gender: u.genero as any,
      workShift: u.escalaTrabalho ?? undefined,
      description: u.descricao ?? undefined,
      admissionDate: u.dataAdmissao ? new Date(u.dataAdmissao).toLocaleDateString("pt-BR") : undefined,
      emergencyContact: u.contatoEmergencia ?? undefined,
      status: (u.status as "active" | "inactive") ?? "active",
      lastAccessAt: u.ultimoAcesso ? new Date(u.ultimoAcesso).toLocaleString("pt-BR") : "Recentemente",
      createdAt: new Date(u.criadoEm).toISOString(),
    }));
  } catch (error) {
    console.error("Erro ao buscar usuários no banco:", error);
    return [];
  }
}

import crypto from "crypto";

export async function createUserAction(
  userData: Omit<User, "id" | "createdAt"> & { password?: string }
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const cleanEmail = userData.email.trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, error: "O e-mail é obrigatório." };
    }

    // 1. Verifica se já existe usuário com este e-mail
    const existing = await prisma.usuario.findUnique({
      where: { email: cleanEmail },
    });
    if (existing) {
      return {
        success: false,
        error: `O e-mail "${cleanEmail}" já está cadastrado no banco de dados.`,
      };
    }

    // 2. Garante uma unidade válida existente
    let effectiveUnitId: string | null = null;
    if (userData.unitId) {
      const checkUnit = await prisma.unidade.findUnique({
        where: { id: userData.unitId },
      });
      if (checkUnit) {
        effectiveUnitId = checkUnit.id;
      }
    }

    if (!effectiveUnitId) {
      const defaultUnitRes = await getOrCreateDefaultUnit();
      if (!defaultUnitRes.unit) {
        return {
          success: false,
          error: "Não foi possível vincular o usuário a uma unidade industrial válida.",
        };
      }
      effectiveUnitId = defaultUnitRes.unit.id;
    }

    // 3. Hash de senha seguro caso fornecida
    let senhaHash: string | null = null;
    if (userData.password) {
      senhaHash = crypto.createHash("sha256").update(userData.password).digest("hex");
    }

    // 4. Criação no PostgreSQL via Prisma
    const created = await prisma.usuario.create({
      data: {
        unidadeId: effectiveUnitId,
        nome: userData.name.trim(),
        email: cleanEmail,
        senhaHash: senhaHash,
        papel: ROLE_TO_PRISMA[userData.role] ?? "OPERADOR",
        iniciaisAvatar: userData.avatarInitials ?? userData.name.slice(0, 2).toUpperCase(),
        avatarUrl: userData.avatarUrl ?? null,
        telefone: userData.phone ?? null,
        idade: userData.age ?? null,
        genero: userData.gender ?? null,
        escalaTrabalho: userData.workShift ?? null,
        descricao: userData.description ?? null,
        contatoEmergencia: userData.emergencyContact ?? null,
        status: userData.status ?? "ativo",
      },
      include: { unidade: true },
    });

    return {
      success: true,
      user: {
        ...userData,
        email: created.email,
        id: created.id,
        createdAt: new Date(created.criadoEm).toISOString(),
        unitId: created.unidadeId,
        unitName: created.unidade?.nome ?? userData.unitName,
      },
    };
  } catch (error: any) {
    console.error("Erro ao criar usuário no banco:", error);
    if (error?.code === "P2002") {
      return { success: false, error: "Este e-mail já existe no banco de dados." };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido ao cadastrar usuário.",
    };
  }
}

export async function updateUserAction(
  id: string,
  patch: Partial<User> & { password?: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    let senhaHash: string | undefined = undefined;
    if (patch.password) {
      senhaHash = crypto.createHash("sha256").update(patch.password).digest("hex");
    }

    await prisma.usuario.update({
      where: { id },
      data: {
        nome: patch.name ? patch.name.trim() : undefined,
        email: patch.email ? patch.email.trim().toLowerCase() : undefined,
        senhaHash: senhaHash,
        papel: patch.role ? ROLE_TO_PRISMA[patch.role] : undefined,
        iniciaisAvatar: patch.avatarInitials,
        avatarUrl: patch.avatarUrl,
        telefone: patch.phone,
        idade: patch.age,
        genero: patch.gender,
        escalaTrabalho: patch.workShift,
        descricao: patch.description,
        contatoEmergencia: patch.emergencyContact,
        status: patch.status,
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error(`Erro ao atualizar usuário ${id}:`, error);
    if (error?.code === "P2002") {
      return { success: false, error: "O novo e-mail informado já está em uso por outro usuário." };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao atualizar usuário.",
    };
  }
}

export async function deleteUserAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.usuario.delete({
      where: { id },
    });
    return { success: true };
  } catch (error) {
    console.error(`Erro ao excluir usuário ${id}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro ao excluir usuário.",
    };
  }
}
