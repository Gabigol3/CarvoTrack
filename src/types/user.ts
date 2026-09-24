// ─── User & Auth Types ─────────────────────────────────────────────
// Tipagem centralizada para autenticação, gestão e perfil detalhado de usuários.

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
  avatarUrl?: string;
  phone?: string;
  age?: number;
  gender?: "Masculino" | "Feminino" | "Não-binário" | "Outro" | "Prefiro não informar";
  workShift?: string; // Escala de trabalho (ex: "12x36 — Diurno (07h às 19h)")
  description?: string; // Portfólio breve / biografia profissional
  skills?: string[];
  certifications?: string[];
  admissionDate?: string;
  emergencyContact?: string;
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
