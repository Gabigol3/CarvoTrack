"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { User, AuthState, UserRole } from "@/types/user";
import { showToast } from "@/lib/toast";

export const INITIAL_SYSTEM_USERS: User[] = [
  {
    id: "usr_001",
    name: "Gabri",
    email: "gabri@carvotrack.com",
    role: "admin",
    unitId: "unit_001",
    unitName: "Unidade Matriz (Curvelo/MG)",
    avatarInitials: "GB",
    phone: "(38) 99841-2030",
    age: 32,
    gender: "Masculino",
    workShift: "Administrativo Integral (08h às 18h)",
    description:
      "Líder de operações industriais e arquiteto de sistemas na CarvoTrack. Especialista em automação de baterias de fornos, telemetria térmica em tempo real, sustentabilidade e governança de dados operacionais.",
    skills: ["Automação Industrial", "Governança de Dados", "Segurança NR-13", "Arquitetura de Sistemas"],
    certifications: ["Engenharia de Automação", "Gestão Industrial Lean", "Auditoria Ambiental ISO 14001"],
    admissionDate: "15/01/2023",
    status: "active",
    createdAt: "2025-01-15T08:00:00Z",
    lastAccessAt: "Agora mesmo",
  },
  {
    id: "usr_002",
    name: "Marcos Vinícius",
    email: "marcos.gestor@carvotrack.com",
    role: "gestor",
    unitId: "unit_001",
    unitName: "Unidade Matriz (Curvelo/MG)",
    avatarInitials: "MV",
    phone: "(38) 99123-4567",
    age: 41,
    gender: "Masculino",
    workShift: "Administrativo & Supervisão de Planta (07h às 17h)",
    description:
      "Gestor de produção com mais de 14 anos de experiência no setor de carvoejamento e bio-redutores. Responsável pela emissão de balanços executivos, relatórios de rendimento gravimétrico e controle de custos de enfornamento.",
    skills: ["Emissão de Relatórios Oficiais", "Gestão de Rendimento", "Balanço de Massa", "Liderança de Equipes"],
    certifications: ["MBA em Gestão da Produção", "Auditoria de Balança Rodoviária", "NR-12 e NR-33"],
    admissionDate: "01/02/2023",
    status: "active",
    createdAt: "2025-02-01T08:00:00Z",
    lastAccessAt: "Hoje às 15:30",
  },
  {
    id: "usr_003",
    name: "Carlos Mendes",
    email: "carlos.mendes@carvotrack.com",
    role: "operador",
    unitId: "unit_001",
    unitName: "Setor A — Bateria Norte",
    avatarInitials: "CM",
    phone: "(38) 98877-6655",
    age: 29,
    gender: "Masculino",
    workShift: "12x36 — Diurno (07h às 19h)",
    description:
      "Operador de campo experiente no recebimento de madeira, conferência de umidade de toretes em pátio, carregamento de fornos de alvenaria e acompanhamento do ciclo de fumaça e resfriamento.",
    skills: ["Cadastro de Lotes", "Pesagem Rodoviária", "Medição de Umidade", "Operação de Fornos Rabo-Quente"],
    certifications: ["Operador de Empilhadeira e Tratores", "Brigada de Emergência", "NR-35 Trabalho em Altura"],
    admissionDate: "10/02/2024",
    status: "active",
    createdAt: "2025-02-10T08:00:00Z",
    lastAccessAt: "Hoje às 14:10",
  },
  {
    id: "usr_004",
    name: "Dra. Ana Paula Reis",
    email: "ana.reis@carvotrack.com",
    role: "engenheiro",
    unitId: "unit_001",
    unitName: "Laboratório Central & Telemetria",
    avatarInitials: "AR",
    phone: "(38) 99765-4321",
    age: 36,
    gender: "Feminino",
    workShift: "Comercial Flexível (08h às 17h)",
    description:
      "Doutora em Engenharia de Materiais e Processos Térmicos. Lidera o laboratório de análise imediata de carvão vegetal (carbono fixo, cinzas, voláteis), calibração de termopares IoT e projetos de neutralidade de carbono ESG.",
    skills: ["Curvas de Pirólise", "Calibração de Termopares", "Análise Imediata", "Balanço ESG e CO₂"],
    certifications: ["Doutorado em Ciência Térmica (UFMG)", "Especialista em Metrologia e IoT Industrial"],
    admissionDate: "18/02/2023",
    status: "active",
    createdAt: "2025-02-18T08:00:00Z",
    lastAccessAt: "Hoje às 11:30",
  },
  {
    id: "usr_005",
    name: "Juliana Duarte",
    email: "juliana.duarte@carvotrack.com",
    role: "logistica",
    unitId: "unit_001",
    unitName: "Balança & Expedição",
    avatarInitials: "JD",
    phone: "(38) 98456-7890",
    age: 34,
    gender: "Feminino",
    workShift: "Turno A (06h às 15h)",
    description:
      "Supervisora de pátio e cadeia de suprimentos da unidade. Coordena a balança rodoviária, agendamento de frotas de toretes, controle de estoque estático e expedição de carvão vegetal a granel.",
    skills: ["Gestão de Pátio", "Controle de Frotas", "Balança Rodoviária", "Expedição de Carvão"],
    certifications: ["Tecnóloga em Logística Industrial", "Gestão de Cadeia de Suprimentos Siderúrgicos"],
    admissionDate: "05/03/2024",
    status: "active",
    createdAt: "2025-03-05T08:00:00Z",
    lastAccessAt: "Ontem às 16:45",
  },
  {
    id: "usr_006",
    name: "Roberto Lima",
    email: "roberto.lima@carvotrack.com",
    role: "operador",
    unitId: "unit_001",
    unitName: "Setor B — Bateria Leste",
    avatarInitials: "RL",
    phone: "(38) 99345-6781",
    age: 38,
    gender: "Masculino",
    workShift: "12x36 — Noturno (19h às 07h)",
    description:
      "Operador noturno especialista na fase exotérmica da pirólise, controle de tiragem de chaminés, selagem de fornos e resfriamento preventivo. Integrante titular da CIPA e brigada de incêndio.",
    skills: ["Vigília Térmica Noturna", "NR-33 Espaço Confinado", "Combate a Incêndios", "Controle de Queima"],
    certifications: ["Brigadista Industrial Nível 2", "Operador de Maquinário Pesado"],
    admissionDate: "12/03/2024",
    status: "active",
    createdAt: "2025-03-12T08:00:00Z",
    lastAccessAt: "Ontem às 17:00",
  },
];

const STORAGE_KEY_AUTH = "carvotrack_auth";
const STORAGE_KEY_USERS = "carvotrack_users_list_v1";

interface AuthContextType extends AuthState {
  users: User[];
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  switchUser: (userId: string) => void;
  addUser: (userData: Omit<User, "id" | "createdAt">) => User;
  updateUser: (updatedUser: User) => void;
  deleteUser: (userId: string) => boolean;
  setRole: (userId: string, role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_SYSTEM_USERS);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Carrega lista de usuários e sessão atual do localStorage
  useEffect(() => {
    try {
      let loadedUsers = INITIAL_SYSTEM_USERS;
      const storedUsers = localStorage.getItem(STORAGE_KEY_USERS);
      if (storedUsers) {
        const parsed = JSON.parse(storedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Garante que campos novos de portfólio existam
          loadedUsers = parsed.map((u: User) => {
            const initialMatch = INITIAL_SYSTEM_USERS.find((i) => i.id === u.id);
            return {
              ...initialMatch,
              ...u,
            };
          });
        }
      } else {
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(INITIAL_SYSTEM_USERS));
      }
      setUsers(loadedUsers);

      const storedAuth = localStorage.getItem(STORAGE_KEY_AUTH);
      if (storedAuth) {
        const parsedUser = JSON.parse(storedAuth) as User;
        const synced = loadedUsers.find((u) => u.id === parsedUser.id) || parsedUser;
        setUser(synced);
        setIsAuthenticated(true);
      } else {
        const defaultAdmin = loadedUsers[0] || INITIAL_SYSTEM_USERS[0];
        setUser(defaultAdmin);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(defaultAdmin));
      }
    } catch {
      setUser(INITIAL_SYSTEM_USERS[0]);
      setIsAuthenticated(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveUsersList = useCallback((newUsers: User[]) => {
    setUsers(newUsers);
    try {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(newUsers));
    } catch {
      // Ignorar erros de armazenamento
    }
  }, []);

  const switchUser = useCallback(
    (userId: string) => {
      const targetUser = users.find((u) => u.id === userId);
      if (!targetUser) {
        showToast("Usuário não encontrado.", "error");
        return;
      }
      setUser(targetUser);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(targetUser));
      showToast(`Acesso alterado para: ${targetUser.name} (${targetUser.role.toUpperCase()})`, "success");
    },
    [users]
  );

  const login = useCallback(
    async (email: string, _password: string): Promise<boolean> => {
      void _password;
      await new Promise((r) => setTimeout(r, 600));

      const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        setUser(existing);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(existing));
        return true;
      }

      const initials = email
        .split("@")[0]
        .split(".")
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2) || "CT";

      const newUser: User = {
        id: `usr_${Date.now()}`,
        email,
        name: email
          .split("@")[0]
          .replace(/\./g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase()),
        role: email.includes("operador") ? "operador" : email.includes("gestor") ? "gestor" : "admin",
        unitId: "unit_001",
        unitName: "Unidade Matriz",
        avatarInitials: initials,
        phone: "(38) 99999-0000",
        age: 30,
        gender: "Prefiro não informar",
        workShift: "Administrativo (08h às 17h)",
        description: "Colaborador do sistema CarvoTrack.",
        status: "active",
        createdAt: new Date().toISOString(),
        lastAccessAt: "Agora mesmo",
      };

      const updatedUsers = [...users, newUser];
      saveUsersList(updatedUsers);
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(newUser));
      return true;
    },
    [users, saveUsersList]
  );

  const register = useCallback(
    async (name: string, email: string, _password: string, role: UserRole): Promise<boolean> => {
      void _password;
      await new Promise((r) => setTimeout(r, 600));

      const initials = name
        .split(" ")
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2) || "CT";

      const newUser: User = {
        id: `usr_${Date.now()}`,
        name,
        email,
        role,
        unitId: "unit_001",
        unitName: "Unidade Matriz",
        avatarInitials: initials,
        phone: "(38) 99999-0000",
        age: 28,
        gender: "Prefiro não informar",
        workShift: role === "operador" ? "12x36 — Diurno (07h às 19h)" : "Administrativo (08h às 17h)",
        description: `Colaborador cadastrado como ${role.toUpperCase()} na planta da CarvoTrack.`,
        status: "active",
        createdAt: new Date().toISOString(),
        lastAccessAt: "Agora mesmo",
      };

      const updatedUsers = [...users, newUser];
      saveUsersList(updatedUsers);
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(newUser));
      return true;
    },
    [users, saveUsersList]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const addUser = useCallback(
    (userData: Omit<User, "id" | "createdAt">): User => {
      const initials = userData.avatarInitials ||
        userData.name
          .split(" ")
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("")
          .slice(0, 2) || "CT";

      const newUser: User = {
        ...userData,
        id: `usr_${Date.now()}`,
        avatarInitials: initials,
        createdAt: new Date().toISOString(),
        lastAccessAt: "Recém-criado",
      };

      const updated = [...users, newUser];
      saveUsersList(updated);
      return newUser;
    },
    [users, saveUsersList]
  );

  const updateUser = useCallback(
    (updatedUser: User) => {
      const updated = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
      saveUsersList(updated);
      if (user?.id === updatedUser.id) {
        setUser(updatedUser);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updatedUser));
      }
    },
    [users, user, saveUsersList]
  );

  const setRole = useCallback(
    (userId: string, role: UserRole) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return;
      const updated = { ...target, role };
      updateUser(updated);
    },
    [users, updateUser]
  );

  const deleteUser = useCallback(
    (userId: string): boolean => {
      if (user?.id === userId) {
        showToast("Não é possível excluir o usuário atualmente logado.", "error");
        return false;
      }
      const adminCount = users.filter((u) => u.role === "admin").length;
      const toDelete = users.find((u) => u.id === userId);
      if (toDelete?.role === "admin" && adminCount <= 1) {
        showToast("Não é permitido excluir o único Administrador do sistema.", "error");
        return false;
      }

      const updated = users.filter((u) => u.id !== userId);
      saveUsersList(updated);
      return true;
    },
    [users, user, saveUsersList]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        switchUser,
        addUser,
        updateUser,
        deleteUser,
        setRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
