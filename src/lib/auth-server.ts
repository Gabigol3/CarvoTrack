import { getSession, type SessionPayload } from "./session";
import type { UserRole } from "@/types/user";

export class AuthError extends Error {
  code: "UNAUTHORIZED" | "FORBIDDEN";
  constructor(message: string, code: "UNAUTHORIZED" | "FORBIDDEN") {
    super(message);
    this.code = code;
    this.name = "AuthError";
  }
}

/**
 * Valida a sessão no servidor e verifica se o papel do usuário está entre os permitidos.
 * Lança AuthError caso não esteja autenticado ou não possua privilégios.
 */
export async function requireAuth(allowedRoles?: UserRole[]): Promise<SessionPayload> {
  const session = await getSession();

  if (!session) {
    throw new AuthError("Acesso não autorizado. Sessão inexistente ou expirada.", "UNAUTHORIZED");
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = session.role as UserRole;
    if (!allowedRoles.includes(userRole)) {
      throw new AuthError(
        `Permissão insuficiente. O cargo "${session.role}" não tem autorização para esta operação.`,
        "FORBIDDEN"
      );
    }
  }

  return session;
}

/**
 * Retorna a sessão ativa ou null caso o usuário não esteja logado.
 */
export async function getCurrentSession(): Promise<SessionPayload | null> {
  return await getSession();
}
