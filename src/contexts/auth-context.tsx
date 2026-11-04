"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { User, AuthState, UserRole } from "@/types/user";
import { showToast } from "@/lib/toast";
import {
  getUsersAction,
  authenticateUserAction,
  createUserAction,
  updateUserAction,
  deleteUserAction,
  logoutAction,
  switchSessionUserAction,
} from "@/actions/users";

export const INITIAL_SYSTEM_USERS: User[] = [];

const STORAGE_KEY_AUTH = "carvotrack_auth";
const STORAGE_KEY_USERS = "carvotrack_users_list_v1";

interface AuthContextType extends AuthState {
  users: User[];
  login: (email: string, password?: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    role: UserRole,
    unitId?: string,
    unitName?: string
  ) => Promise<{ success: boolean; error?: string }>;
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
  const [users, setUsers] = useState<User[]>([]);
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
          if (!prev) return null;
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
        // Garante cookie HttpOnly sincronizado no servidor
        if (parsedUser.id) {
          switchSessionUserAction(parsedUser.id).catch(() => {});
        }
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
      // Sincroniza em background com o PostgreSQL Neon
      refreshUsersFromDb();
    }
  }, [refreshUsersFromDb]);

  const switchUser = useCallback(
    async (userId: string) => {
      const targetUser = users.find((u) => u.id === userId);
      if (!targetUser) {
        showToast("Usuário não encontrado.", "error");
        return;
      }
      setUser(targetUser);
      setIsAuthenticated(true);
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(targetUser));

      // Atualiza cookie HttpOnly no servidor
      try {
        await switchSessionUserAction(userId);
      } catch (err) {
        console.warn("Aviso ao definir cookie de sessão:", err);
      }

      showToast(`Acesso alterado para: ${targetUser.name} (${targetUser.role.toUpperCase()})`, "success");
    },
    [users]
  );

  const login = useCallback(
    async (email: string, password?: string): Promise<boolean> => {
      const cleanEmail = email.trim().toLowerCase();

      // 1. Tenta autenticação direta no PostgreSQL Neon
      const authRes = await authenticateUserAction(cleanEmail, password);
      if (authRes.success && authRes.user) {
        setUser(authRes.user);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(authRes.user));
        setUsers((prev) => {
          const exists = prev.some((u) => u.id === authRes.user!.id);
          const next = exists
            ? prev.map((u) => (u.id === authRes.user!.id ? authRes.user! : u))
            : [...prev, authRes.user!];
          try {
            localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(next));
          } catch {}
          return next;
        });
        return true;
      }

      // 2. Fallback para lista em memória/local
      const target = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (target) {
        setUser(target);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(target));
        return true;
      }

      return false;
    },
    [users]
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      role: UserRole,
      unitId?: string,
      unitName?: string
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
        unitId: unitId || "",
        unitName: unitName || "Unidade Matriz",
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

  const logout = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    setUser(null);
    setIsAuthenticated(false);
    try {
      await logoutAction();
    } catch (e) {
      console.error("Erro ao invalidar cookie de sessão:", e);
    }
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
