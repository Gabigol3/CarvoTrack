// ─── RBAC / Permissões e Cargos do CarvoTrack ─────────────────────────
// Centraliza a matriz de acessos, funções e restrições por cargo no sistema.

import type { UserRole } from "@/types/user";

export type Permission =
  | "generate_reports"   // Emitir relatórios oficiais em PDF e Excel
  | "create_batch"       // Cadastrar e editar lotes de madeira
  | "manage_furnaces"    // Cadastrar, editar e configurar fornos
  | "manage_sensors"     // Calibrar e configurar sensores IoT
  | "manage_logistics"   // Gerenciar estoques, encomendas e transportes
  | "manage_users"       // Cadastrar, alterar cargos e gerenciar usuários
  | "manage_settings"    // Configurações gerais e parâmetros industriais
  | "view_analytics"     // Visualizar dashboards, gráficos e telemetria
  | "view_commercial";   // Acompanhar pedidos e clientes comerciais

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    "generate_reports",
    "create_batch",
    "manage_furnaces",
    "manage_sensors",
    "manage_logistics",
    "manage_users",
    "manage_settings",
    "view_analytics",
    "view_commercial",
  ],
  gestor: [
    "generate_reports",
    "create_batch",
    "manage_furnaces",
    "manage_sensors",
    "manage_logistics",
    "manage_settings",
    "view_analytics",
    "view_commercial",
  ],
  engenheiro: [
    "create_batch",
    "manage_furnaces",
    "manage_sensors",
    "view_analytics",
  ],
  operador: [
    "create_batch",
    "view_analytics",
  ],
  logistica: [
    "create_batch",
    "manage_logistics",
    "view_analytics",
    "view_commercial",
  ],
  visualizador: [
    "view_analytics",
  ],
};

export interface RoleInfo {
  role: UserRole;
  label: string;
  badgeLabel: string;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  description: string;
  permissionsSummary: string[];
  restrictionsSummary: string[];
}

export const ROLE_DETAILS: Record<UserRole, RoleInfo> = {
  admin: {
    role: "admin",
    label: "Administrador Geral",
    badgeLabel: "Administrador",
    badgeColor: "text-amber-400",
    badgeBg: "bg-amber-400/10",
    badgeBorder: "border-amber-400/30",
    description:
      "Acesso irrestrito a todos os módulos operacionais, segurança, auditoria e gestão de usuários.",
    permissionsSummary: [
      "Acesso completo ao sistema e configurações",
      "Emissão de todos os relatórios em PDF e Excel",
      "Gestão de usuários, senhas e níveis de acesso",
      "Cadastro e modificação de fornos, lotes e sensores",
      "Administração de estoques, transportes e parâmetros",
    ],
    restrictionsSummary: ["Nenhuma restrição de sistema."],
  },
  gestor: {
    role: "gestor",
    label: "Gerente / Gestor Operacional",
    badgeLabel: "Gestor",
    badgeColor: "text-brasa",
    badgeBg: "bg-brasa/10",
    badgeBorder: "border-brasa/30",
    description:
      "Liderança executiva da unidade. Responsável pela emissão de relatórios oficiais, metas de rendimento e gestão geral.",
    permissionsSummary: [
      "Emissão oficial de todos os Relatórios (PDF e Excel)",
      "Gestão de produção, metas e rendimento gravimétrico",
      "Supervisão de lotes, fornos, logística e estoque",
      "Ajuste de parâmetros operacionais da unidade",
      "Visualização de auditorias e indicadores ESG",
    ],
    restrictionsSummary: [
      "Não altera credenciais mestras de Administrador do sistema",
    ],
  },
  engenheiro: {
    role: "engenheiro",
    label: "Engenheiro Químico / Processos",
    badgeLabel: "Engenheiro",
    badgeColor: "text-sky-400",
    badgeBg: "bg-sky-400/10",
    badgeBorder: "border-sky-400/30",
    description:
      "Responsável técnico pela curva térmica de pirólise, calibração de termopares IoT e eficiência de rendimento.",
    permissionsSummary: [
      "Configuração e calibração de sensores e termopares IoT",
      "Cadastro e ajuste de parâmetros de fornos e baterias",
      "Acompanhamento analítico de curvas de carbonização",
      "Cadastro e inspeção técnica de lotes de madeira",
      "Monitoramento de emissões e balanço ESG",
    ],
    restrictionsSummary: [
      "Bloqueado para emissão de relatórios comerciais e financeiros",
      "Não gerencia usuários ou faturamento",
    ],
  },
  operador: {
    role: "operador",
    label: "Operador de Baterias & Pátio",
    badgeLabel: "Operário / Operador",
    badgeColor: "text-emerald-400",
    badgeBg: "bg-emerald-400/10",
    badgeBorder: "border-emerald-400/30",
    description:
      "Execução em campo: recebimento de madeira, cadastro de novos lotes, pesagem de entrada e acompanhamento de queima.",
    permissionsSummary: [
      "Cadastrar novos lotes de madeira e registrar pesagens",
      "Registrar umidade e origem da matéria-prima",
      "Acompanhar temperaturas em tempo real nos fornos",
      "Visualizar status de queima e resfriamento no painel operacional",
    ],
    restrictionsSummary: [
      "Bloqueado para emissão de relatórios oficiais (PDF / Excel)",
      "Bloqueado para alteração de parâmetros e configurações globais",
      "Bloqueado para gestão de usuários e permissões",
    ],
  },
  logistica: {
    role: "logistica",
    label: "Gerente de Logística & Pátio",
    badgeLabel: "Logística",
    badgeColor: "text-purple-400",
    badgeBg: "bg-purple-400/10",
    badgeBorder: "border-purple-400/30",
    description:
      "Controle da cadeia de suprimentos: balança rodoviária, expedição de carvão, controle de frotas e estoques.",
    permissionsSummary: [
      "Gestão de encomendas, pedidos e expedição",
      "Controle de estoques de madeira e carvão vegetal",
      "Gestão de transporte e frotas de carretas",
      "Registro de entrada de cargas e pesagens de pátio",
    ],
    restrictionsSummary: [
      "Bloqueado para emissão de relatórios executivos de rendimento",
      "Bloqueado para configurações térmicas e gestão de usuários",
    ],
  },
  visualizador: {
    role: "visualizador",
    label: "Visualizador / Auditor Externo",
    badgeLabel: "Visualizador",
    badgeColor: "text-zinc-400",
    badgeBg: "bg-zinc-400/10",
    badgeBorder: "border-zinc-400/30",
    description:
      "Acesso somente leitura para auditorias ambientais, inspeções ou monitoramento em telões.",
    permissionsSummary: [
      "Visualização em tempo real de painéis e gráficos de telemetria",
      "Acompanhamento de status de lotes e fornos (somente leitura)",
    ],
    restrictionsSummary: [
      "Sem permissão de gravação, alteração de lotes ou exportação oficial",
    ],
  },
};

export const PERMISSION_ITEMS: {
  id: Permission;
  label: string;
  description: string;
  category: "Relatórios" | "Operação" | "Técnico" | "Administração";
}[] = [
  {
    id: "generate_reports",
    label: "Emissão de Relatórios Oficiais (PDF & Excel)",
    description: "Exportação de relatórios consolidados, ESG, telemetria e conferência de balança.",
    category: "Relatórios",
  },
  {
    id: "create_batch",
    label: "Cadastro & Gestão de Lotes de Madeira",
    description: "Recebimento no pátio, registro de pesagem, umidade e espécies de madeira.",
    category: "Operação",
  },
  {
    id: "manage_furnaces",
    label: "Cadastro & Configuração de Fornos",
    description: "Criação de novos fornos, definição de capacidades e manutenção de baterias.",
    category: "Operação",
  },
  {
    id: "manage_sensors",
    label: "Calibração e Gestão de Sensores IoT",
    description: "Ajuste de termopares, limites térmicos e calibração de telemetria.",
    category: "Técnico",
  },
  {
    id: "manage_logistics",
    label: "Logística, Estoques e Frotas",
    description: "Controle de caminhões, balança rodoviária, expedição e estoques de carvão.",
    category: "Operação",
  },
  {
    id: "manage_settings",
    label: "Configurações Industriais do Sistema",
    description: "Parâmetros globais, unidades produtivas e regras de automação.",
    category: "Administração",
  },
  {
    id: "manage_users",
    label: "Gestão de Usuários e Permissões",
    description: "Cadastrar operadores, alterar cargos e gerenciar políticas de acesso.",
    category: "Administração",
  },
  {
    id: "view_analytics",
    label: "Visualização de Telemetria e Indicadores",
    description: "Acesso aos gráficos em tempo real, painel de controle e curvas térmicas.",
    category: "Técnico",
  },
];

// Helper Functions
export function hasPermission(role: UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission);
}

export function canGenerateReports(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "generate_reports");
}

export function canCreateBatch(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "create_batch");
}

export function canManageFurnaces(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_furnaces");
}

export function canManageSensors(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_sensors");
}

export function canManageLogistics(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_logistics");
}

export function canManageUsers(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_users");
}

export function canManageSettings(role: UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_settings");
}
