"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { User, AuthState, UserRole } from "@/types/user";
import { showToast } from "@/lib/toast";
import {
  getUsersAction,
  createUserAction,
  updateUserAction,
  deleteUserAction,
} from "@/actions/users";

export const INITIAL_SYSTEM_USERS: User[] = [
  {
    id: "0f68e741-bb44-4b5f-913f-428943ea1f9a",
    name: "Gabri",
    email: "gabri@carvotrack.com",
    role: "admin",
    unitId: "a532c4d0-cee9-4989-bac0-1afa6c558a5f",
    unitName: "Unidade Matriz",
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
    createdAt: "2026-10-07T23:27:44.945Z",
    lastAccessAt: "Agora mesmo",
  },
];

const STORAGE_KEY_AUTH = "carvotrack_auth";
const STORAGE_KEY_USERS = "carvotrack_users_list_v1";

interface AuthContextType extends AuthState {
  users: User[];
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  switchUser: (userId: string) => void;
  addUser: (userData: Omit<User, "id" | "createdAt"> & { password?: string }) => Promise<{ success: boolean; user?: User; error?: string }>;
  updateUser: (updatedUser: User & { password?: string }) => Promise<{ success: boolean; error?: string }>;
  deleteUser: (userId: string) => Promise<boolean>;
  setRole: (userId: string, role: UserRole) => void;
  refreshUsersFromDb: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_SYSTEM_USERS);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const saveUsersList = useCallback((newUsers: User[]) => {
    setUsers(newUsers);
    try {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(newUsers));
    } catch {
      // Ignorar erros
    }
  }, []);

  const refreshUsersFromDb = useCallback(async () => {
    try {
      const dbUsers = await getUsersAction();
      if (dbUsers.length > 0) {
        saveUsersList(dbUsers);
        // Atualiza usuário atual se ele estiver nos usuários do banco
        setUser((prev) => {
          if (!prev) return dbUsers[0];
          const match = dbUsers.find((u) => u.id === prev.id || u.email.toLowerCase() === prev.email.toLowerCase());
          return match || prev;
        });
      }
    } catch (err) {
      console.error("Erro ao sincronizar usuários do banco:", err);
    }
  }, [saveUsersList]);

  // Carrega lista de usuários e sincroniza com o banco de dados
  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem(STORAGE_KEY_USERS);
      if (storedUsers) {
        const parsed = JSON.parse(storedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setUsers(parsed);
        }
      }

      const storedAuth = localStorage.getItem(STORAGE_KEY_AUTH);
      if (storedAuth) {
        const parsedUser = JSON.parse(storedAuth) as User;
        setUser(parsedUser);
        setIsAuthenticated(true);
      } else {
        setUser(INITIAL_SYSTEM_USERS[0]);
        setIsAuthenticated(true);
      }
    } catch {
      setUser(INITIAL_SYSTEM_USERS[0]);
      setIsAuthenticated(true);
    } finally {
      setIsLoading(false);
      // Sincroniza em background com o PostgreSQL Neon
      refreshUsersFromDb();
    }
  }, [refreshUsersFromDb]);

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
      const cleanEmail = email.trim().toLowerCase();

      // Primeiro verifica na lista já carregada
      let target = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!target) {
        // Tenta consultar diretamente no PostgreSQL
        const dbUsers = await getUsersAction();
        target = dbUsers.find((u) => u.email.toLowerCase() === cleanEmail);
        if (target) {
          saveUsersList(dbUsers);
        }
      }

      if (target) {
        setUser(target);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(target));
        return true;
      }

      return false;
    },
    [users, saveUsersList]
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      role: UserRole
    ): Promise<{ success: boolean; error?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      const initials =
        name
          .split(" ")
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("")
          .slice(0, 2) || "CT";

      const userData: Omit<User, "id" | "createdAt"> = {
        name: name.trim(),
        email: cleanEmail,
        role,
        unitId: "",
        unitName: "Unidade Matriz",
        avatarInitials: initials,
        phone: "(38) 99999-0000",
        age: 28,
        gender: "Prefiro não informar",
        workShift: role === "operador" ? "12x36 — Diurno (07h às 19h)" : "Administrativo (08h às 17h)",
        description: `Colaborador cadastrado como ${role.toUpperCase()} na planta da CarvoTrack.`,
        status: "active",
      };

      const res = await createUserAction({ ...userData, password });
      if (!res.success || !res.user) {
        return { success: false, error: res.error || "Erro ao salvar usuário no banco de dados." };
      }

      const createdUser = res.user;
      const updatedUsers = [...users, createdUser];
      saveUsersList(updatedUsers);
      setUser(createdUser);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(createdUser));
      return { success: true };
    },
    [users, saveUsersList]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const addUser = useCallback(
    async (
      userData: Omit<User, "id" | "createdAt"> & { password?: string }
    ): Promise<{ success: boolean; user?: User; error?: string }> => {
      const res = await createUserAction(userData);
      if (!res.success || !res.user) {
        return {
          success: false,
          error: res.error || "Não foi possível cadastrar o usuário no banco de dados.",
        };
      }

      const updated = [...users, res.user];
      saveUsersList(updated);
      return { success: true, user: res.user };
    },
    [users, saveUsersList]
  );

  const updateUser = useCallback(
    async (updatedUser: User & { password?: string }): Promise<{ success: boolean; error?: string }> => {
      const res = await updateUserAction(updatedUser.id, updatedUser);
      if (!res.success) {
        return { success: false, error: res.error || "Erro ao atualizar usuário no banco de dados." };
      }

      const updated = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
      saveUsersList(updated);
      if (user?.id === updatedUser.id) {
        setUser(updatedUser);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(updatedUser));
      }
      return { success: true };
    },
    [users, user, saveUsersList]
  );

  const deleteUser = useCallback(
    async (userId: string): Promise<boolean> => {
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

      // Remove do banco de dados
      try {
        await deleteUserAction(userId);
      } catch (err) {
        console.error("Erro ao remover usuário do banco:", err);
      }

      return true;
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
        refreshUsersFromDb,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
