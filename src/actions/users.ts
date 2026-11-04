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
import bcrypt from "bcryptjs";
import { createSessionCookie, destroySession, getSession } from "@/lib/session";

export async function switchSessionUserAction(
  userId: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const dbUser = await prisma.usuario.findUnique({
      where: { id: userId },
      include: { unidade: true },
    });

    if (!dbUser || dbUser.deletadoEm) {
      return { success: false, error: "Usuário não encontrado." };
    }

    const userRole = PRISMA_TO_ROLE[dbUser.papel as PapelUsuario] ?? "operador";

    await createSessionCookie({
      userId: dbUser.id,
      email: dbUser.email,
      name: dbUser.nome,
      role: userRole,
      unitId: dbUser.unidadeId,
      unitName: dbUser.unidade?.nome ?? "Unidade Matriz",
    });

    const user: User = {
      id: dbUser.id,
      name: dbUser.nome,
      email: dbUser.email,
      role: userRole,
      unitId: dbUser.unidadeId,
      unitName: dbUser.unidade?.nome ?? "Unidade Matriz",
      avatarInitials: dbUser.iniciaisAvatar ?? dbUser.nome.slice(0, 2).toUpperCase(),
      avatarUrl: dbUser.avatarUrl ?? undefined,
      phone: dbUser.telefone ?? undefined,
      age: dbUser.idade ?? undefined,
      gender: dbUser.genero as any,
      workShift: dbUser.escalaTrabalho ?? undefined,
      description: dbUser.descricao ?? undefined,
      status: (dbUser.status as "active" | "inactive") ?? "active",
      lastAccessAt: "Agora mesmo",
      createdAt: new Date(dbUser.criadoEm).toISOString(),
    };

    return { success: true, user };
  } catch (error) {
    console.error("Erro ao alternar sessão de usuário:", error);
    return { success: false, error: "Falha ao definir sessão." };
  }
}

export async function logoutAction(): Promise<{ success: boolean }> {
  try {
    await destroySession();
    return { success: true };
  } catch (error) {
    console.error("Erro ao realizar logout:", error);
    return { success: false };
  }
}

export async function authenticateUserAction(
  email: string,
  password?: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const dbUser = await prisma.usuario.findUnique({
      where: { email: cleanEmail },
      include: { unidade: true },
    });

    if (!dbUser || dbUser.deletadoEm) {
      return { success: false, error: "Usuário não encontrado com este e-mail." };
    }

    if (dbUser.status === "inativo" || dbUser.status === "bloqueado") {
      return {
        success: false,
        error: "Esta conta de usuário está suspensa ou desativada. Contate a administração.",
      };
    }

    if (dbUser.senhaHash && password) {
      const isBcrypt = dbUser.senhaHash.startsWith("$2a$") || dbUser.senhaHash.startsWith("$2b$");
      let passwordMatches = false;

      if (isBcrypt) {
        passwordMatches = await bcrypt.compare(password, dbUser.senhaHash);
      } else {
        // Fallback para senhas legadas salvas em SHA-256
        const sha256Hash = crypto.createHash("sha256").update(password).digest("hex");
        passwordMatches = (sha256Hash === dbUser.senhaHash);

        // Migração transparente da senha legada para bcrypt com fator de custo 12
        if (passwordMatches) {
          try {
            const upgradedHash = await bcrypt.hash(password, 12);
            await prisma.usuario.update({
              where: { id: dbUser.id },
              data: { senhaHash: upgradedHash },
            });
          } catch {
            // Ignora falha de upgrade não-bloqueante
          }
        }
      }

      if (!passwordMatches) {
        return { success: false, error: "Senha incorreta. Verifique suas credenciais." };
      }
    }

    try {
      await prisma.usuario.update({
        where: { id: dbUser.id },
        data: { ultimoAcesso: new Date() },
      });
    } catch {
      // Ignorar erro de update de último acesso se houver
    }

    const userRole = PRISMA_TO_ROLE[dbUser.papel as PapelUsuario] ?? "operador";

    // Emissão de Cookie HttpOnly e Token JWT assinado
    try {
      await createSessionCookie({
        userId: dbUser.id,
        email: dbUser.email,
        name: dbUser.nome,
        role: userRole,
        unitId: dbUser.unidadeId,
        unitName: dbUser.unidade?.nome ?? "Unidade Matriz",
      });
    } catch (sessionErr) {
      console.warn("Aviso ao gerar cookie de sessão:", sessionErr);
    }

    const user: User = {
      id: dbUser.id,
      name: dbUser.nome,
      email: dbUser.email,
      role: userRole,
      unitId: dbUser.unidadeId,
      unitName: dbUser.unidade?.nome ?? "Unidade Matriz",
      avatarInitials: dbUser.iniciaisAvatar ?? dbUser.nome.slice(0, 2).toUpperCase(),
      avatarUrl: dbUser.avatarUrl ?? undefined,
      phone: dbUser.telefone ?? undefined,
      age: dbUser.idade ?? undefined,
      gender: dbUser.genero as any,
      workShift: dbUser.escalaTrabalho ?? undefined,
      description: dbUser.descricao ?? undefined,
      admissionDate: dbUser.dataAdmissao ? new Date(dbUser.dataAdmissao).toLocaleDateString("pt-BR") : undefined,
      emergencyContact: dbUser.contatoEmergencia ?? undefined,
      status: (dbUser.status as "active" | "inactive") ?? "active",
      lastAccessAt: "Agora mesmo",
      createdAt: new Date(dbUser.criadoEm).toISOString(),
    };

    return { success: true, user };
  } catch (error) {
    console.error("Erro ao autenticar usuário:", error);
    return { success: false, error: "Erro ao conectar com o banco de dados." };
  }
}

export async function createUserAction(
  userData: Omit<User, "id" | "createdAt"> & { password?: string }
): Promise<{ success: boolean; user?: User; error?: string }> {
  try {
    const session = await getSession();
    if (session && session.role?.toLowerCase() !== "admin") {
      return {
        success: false,
        error: "Permissão insuficiente. Apenas Administradores podem cadastrar novos usuários no sistema.",
      };
    }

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

    // 3. Hash de senha seguro com bcrypt e 12 rounds
    let senhaHash: string | null = null;
    if (userData.password) {
      senhaHash = await bcrypt.hash(userData.password, 12);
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
      senhaHash = await bcrypt.hash(patch.password, 12);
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
    const session = await getSession();
    if (session && session.role?.toLowerCase() !== "admin") {
      return { success: false, error: "Permissão insuficiente. Apenas Administradores podem excluir usuários." };
    }

    await prisma.usuario.update({
      where: { id },
      data: { deletadoEm: new Date(), status: "inativo" },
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

export async function toggleUserStatusAction(
  id: string,
  newStatus: "active" | "inactive"
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (session && session.role?.toLowerCase() !== "admin") {
      return { success: false, error: "Apenas Administradores podem suspender ou reativar colaboradores." };
    }

    const prismaStatus = newStatus === "active" ? "ativo" : "inativo";
    await prisma.usuario.update({
      where: { id },
      data: { status: prismaStatus },
    });

    return { success: true };
  } catch (error) {
    console.error(`Erro ao alterar status do usuário ${id}:`, error);
    return { success: false, error: "Erro ao atualizar status do usuário." };
  }
}

export async function changePasswordAction(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return { success: false, error: "Usuário não autenticado." };
    }

    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "A nova senha deve ter no mínimo 6 caracteres." };
    }

    const dbUser = await prisma.usuario.findUnique({
      where: { id: session.userId },
    });

    if (!dbUser || !dbUser.senhaHash) {
      return { success: false, error: "Usuário não localizado para alteração de senha." };
    }

    // Verifica a senha atual
    const isBcrypt = dbUser.senhaHash.startsWith("$2a$") || dbUser.senhaHash.startsWith("$2b$");
    let currentMatches = false;

    if (isBcrypt) {
      currentMatches = await bcrypt.compare(currentPassword, dbUser.senhaHash);
    } else {
      const sha256Hash = crypto.createHash("sha256").update(currentPassword).digest("hex");
      currentMatches = (sha256Hash === dbUser.senhaHash);
    }

    if (!currentMatches) {
      return { success: false, error: "A senha atual informada está incorreta." };
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.usuario.update({
      where: { id: session.userId },
      data: { senhaHash: newHashedPassword },
    });

    return { success: true };
  } catch (error) {
    console.error("Erro ao alterar senha:", error);
    return { success: false, error: "Erro ao processar alteração de senha." };
  }
}
