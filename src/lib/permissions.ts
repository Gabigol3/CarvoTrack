// ─── RBAC / Permissões e Cargos do CarvoTrack ─────────────────────────
// Centraliza a matriz de acessos, funções e restrições por cargo no sistema.

import type { UserRole } from "@/types/user";

export type Permission =
  | "generate_reports"   // Emitir relatórios oficiais em PDF e Excel
  | "create_batch"       // Cadastrar e editar lotes de madeira
  | "manage_furnaces"    // Cadastrar, editar e excluir fornos industriais
  | "manage_sensors"     // Calibrar, cadastrar e configurar sensores IoT
  | "manage_logistics"   // Gerenciar estoques, encomendas e transportes
  | "view_users"         // Visualizar usuários e andamento da equipe (Gestor e Admin)
  | "create_users"       // Cadastrar novos usuários no sistema (EXCLUSIVO ADMIN)
  | "manage_users"       // Alterar, gerenciar e excluir usuários (EXCLUSIVO ADMIN)
  | "manage_companies"   // Cadastrar, alterar e excluir empresas corporativas e plantas (EXCLUSIVO ADMIN)
  | "manage_settings"    // Configurações industriais e globais do sistema (EXCLUSIVO ADMIN)
  | "view_analytics"     // Visualizar dashboards, gráficos e telemetria
  | "view_commercial"    // Acompanhar pedidos e clientes comerciais
  | "access_operations"  // Acesso à Operação Central (Visão Geral, Monitoramento, Fornos, Lotes, Sensores)
  | "access_logistics"   // Acesso a Logística & Pátio (Encomendas, Estoques, Transporte)
  | "access_management"; // Acesso a Gestão & Inteligência (Produção, Relatórios, Rendimento, Sustentabilidade)

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    "generate_reports",
    "create_batch",
    "manage_furnaces",
    "manage_sensors",
    "manage_logistics",
    "view_users",
    "create_users",
    "manage_users",
    "manage_companies",
    "manage_settings",
    "view_analytics",
    "view_commercial",
    "access_operations",
    "access_logistics",
    "access_management",
  ],
  gestor: [
    "generate_reports",
    "create_batch",
    "manage_logistics",
    "view_users",
    "view_analytics",
    "view_commercial",
    "access_operations",
    "access_logistics",
    "access_management",
  ],
  engenheiro: [
    "create_batch",
    "manage_furnaces",
    "manage_sensors",
    "view_analytics",
    "access_operations",
  ],
  operador: [
    "create_batch",
    "view_analytics",
    "access_operations",
  ],
  logistica: [
    "manage_logistics",
    "view_commercial",
    "access_logistics",
  ],
  visualizador: [
    "view_analytics",
    "access_operations",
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
      "Acesso irrestrito a todos os módulos operacionais, segurança, auditoria, configurações e controle total de usuários.",
    permissionsSummary: [
      "Acesso completo e irrestrito a todas as telas do sistema",
      "Único autorizado a cadastrar e gerenciar novos usuários",
      "Emissão de todos os relatórios oficiais em PDF e Excel",
      "Cadastro, edição e exclusão de fornos, sensores e lotes",
      "Administração de empresas, plantas, estoques e configurações",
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
      "Liderança executiva da unidade. Acompanha o andamento dos processos, visualiza usuários e emite relatórios oficiais.",
    permissionsSummary: [
      "Visualização e acompanhamento de usuários da equipe e andamento",
      "Acompanhamento do andamento dos processos produtivos",
      "Emissão oficial de todos os relatórios industriais e ESG",
      "Supervisão de lotes, estoques e logística de transporte",
    ],
    restrictionsSummary: [
      "Bloqueado para cadastrar novos usuários (exclusivo Administrador)",
      "Bloqueado para alteração de parâmetros mestres e empresas",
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
      "Responsável técnico pelos fornos, sensores IoT e curvas de carbonização. Possui acesso geral ao setor de Operação Central.",
    permissionsSummary: [
      "Responsável técnico por cadastrar, alterar e excluir fornos",
      "Calibração, configuração e gestão técnica de sensores IoT",
      "Acesso geral ao setor de Operação Central (Fornos, Lotes, Sensores, Monitoramento)",
      "Cadastro e inspeção técnica de lotes de madeira",
    ],
    restrictionsSummary: [
      "Sem acesso a Logística & Pátio, Gestão de Pessoas ou Configurações Administrativas",
      "Bloqueado para cadastrar ou modificar usuários",
    ],
  },
  operador: {
    role: "operador",
    label: "Operador de Baterias & Pátio",
    badgeLabel: "Operador",
    badgeColor: "text-emerald-400",
    badgeBg: "bg-emerald-400/10",
    badgeBorder: "border-emerald-400/30",
    description:
      "Execução operacional em campo: pode mexer em toda Operação Central e cadastrar novos lotes de madeira. Não cadastra fornos nem sensores.",
    permissionsSummary: [
      "Pode mexer em tudo dentro do setor de Operação Central",
      "Pode cadastrar e gerenciar novos lotes de madeira recebidos",
      "Iniciar queima, registrar apontamentos e acompanhar telemetria em tempo real",
    ],
    restrictionsSummary: [
      "Não cadastra, altera ou exclui fornos nem sensores",
      "Sem acesso às telas de Logística, Gestão, Usuários ou Configurações",
      "Bloqueado para cadastrar usuários e emitir relatórios oficiais",
    ],
  },
  logistica: {
    role: "logistica",
    label: "Equipe de Logística & Pátio",
    badgeLabel: "Logística",
    badgeColor: "text-purple-400",
    badgeBg: "bg-purple-400/10",
    badgeBorder: "border-purple-400/30",
    description:
      "Controle exclusivo da cadeia de suprimentos: balança rodoviária, expedição de carvão, encomendas e estoques.",
    permissionsSummary: [
      "Acesso exclusivo à parte de Logística & Pátio",
      "Gestão de encomendas, pedidos e expedição",
      "Controle de estoques de madeira e carvão vegetal",
      "Gestão de transporte, carretas e balança rodoviária",
    ],
    restrictionsSummary: [
      "Sem acesso às outras telas (Operações Central, Gestão, Usuários, Configurações)",
      "Bloqueado para configurações técnicas de fornos e sensores",
      "Bloqueado para cadastrar novos usuários",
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
      "Acesso somente leitura para auditorias ambientais ou visualização em telões industriais.",
    permissionsSummary: [
      "Visualização em tempo real de painéis e gráficos de telemetria",
      "Acompanhamento de status de lotes e fornos (somente leitura)",
    ],
    restrictionsSummary: [
      "Sem permissão de gravação, alteração de dados ou gestão de usuários",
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
    label: "Cadastro & Gestão de Fornos Industriais",
    description: "Criação, edição e exclusão de fornos (Exclusivo Engenheiro e Administrador).",
    category: "Técnico",
  },
  {
    id: "manage_sensors",
    label: "Calibração e Gestão de Sensores IoT",
    description: "Ajuste de termopares, limites térmicos e calibração (Exclusivo Engenheiro e Administrador).",
    category: "Técnico",
  },
  {
    id: "manage_logistics",
    label: "Logística, Estoques e Frotas",
    description: "Controle de caminhões, balança rodoviária, expedição e estoques de carvão.",
    category: "Operação",
  },
  {
    id: "view_users",
    label: "Visualização de Usuários e Andamento",
    description: "Consultar membros da equipe, status operacional e turnos.",
    category: "Administração",
  },
  {
    id: "create_users",
    label: "Cadastro de Novos Usuários",
    description: "Criar novas contas no sistema (Exclusivo Administrador).",
    category: "Administração",
  },
  {
    id: "manage_users",
    label: "Gestão e Exclusão de Usuários",
    description: "Alterar permissões, redefinir senhas e desativar contas.",
    category: "Administração",
  },
  {
    id: "manage_settings",
    label: "Configurações Industriais do Sistema",
    description: "Parâmetros globais, unidades produtivas e regras de automação.",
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
export function hasPermission(role: string | UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  const normalized = role.toLowerCase() as UserRole;
  if (normalized === "admin") return true; // Administrador tem acesso irrestrito garantido
  const allowed = ROLE_PERMISSIONS[normalized] || [];
  return allowed.includes(permission);
}

export function canGenerateReports(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "generate_reports");
}

export function canCreateBatch(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "create_batch");
}

export function canManageFurnaces(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_furnaces");
}

export function canManageSensors(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_sensors");
}

export function canManageLogistics(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_logistics");
}

export function canViewUsers(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "view_users");
}

export function canCreateUsers(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "create_users");
}

export function canManageUsers(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_users");
}

export function canManageSettings(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_settings");
}

export function canManageCompanies(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "manage_companies");
}

export function canAccessOperations(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "access_operations");
}

export function canAccessLogistics(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "access_logistics");
}

export function canAccessManagement(role: string | UserRole | undefined | null): boolean {
  return hasPermission(role, "access_management");
}
