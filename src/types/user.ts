// ─── User & Auth Types ─────────────────────────────────────────────
// Tipagem centralizada para autenticação e gestão de usuários.

export type UserRole =
  | "admin"
  | "gestor"
  | "engenheiro"
  | "operador"
  | "logistica"
  | "visualizador";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  unitId: string;
  unitName: string;
  avatarInitials: string;
  phone?: string;
  status: "active" | "inactive";
  lastAccessAt?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  gestor: "Gestor",
  engenheiro: "Engenheiro",
  operador: "Operador",
  logistica: "Logística",
  visualizador: "Visualizador",
};
