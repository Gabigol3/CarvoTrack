"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, UserCog, Trash2, Edit2, ShieldAlert, CheckCircle2, XCircle, X, Save } from "lucide-react";
import { showToast } from "@/lib/toast";
import { USER_ROLE_LABELS, type User, type UserRole } from "@/types/user";

const STORAGE_KEY = "carvotrack_users_list_v1";

const DEFAULT_USERS: User[] = [
  {
    id: "usr_1",
    name: "João Silva",
    email: "joao.silva@carvotrack.com",
    role: "admin",
    unitId: "unit_001",
    unitName: "Unidade Matriz",
    avatarInitials: "JS",
    status: "active",
    createdAt: "2025-01-15T08:00:00Z",
  },
  {
    id: "usr_2",
    name: "Carlos Mendes",
    email: "carlos.mendes@carvotrack.com",
    role: "operador",
    unitId: "unit_001",
    unitName: "Unidade Matriz",
    avatarInitials: "CM",
    status: "active",
    createdAt: "2025-02-10T08:00:00Z",
  },
  {
    id: "usr_3",
    name: "Mariana Costa",
    email: "mariana.costa@carvotrack.com",
    role: "gestor",
    unitId: "unit_001",
    unitName: "Unidade Matriz",
    avatarInitials: "MC",
    status: "active",
    createdAt: "2025-03-01T08:00:00Z",
  },
];

export function UsuariosTab() {
  const [users, setUsers] = useState<User[]>(() => {
    if (typeof window === "undefined") return DEFAULT_USERS;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "operador" as UserRole,
    status: "active" as "active" | "inactive",
  });

  const saveUsers = (nextUsers: User[]) => {
    setUsers(nextUsers);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUsers));
    } catch {
      // Ignorar
    }
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setForm({ name: "", email: "", role: "operador", status: "active" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    const updated = users.filter((u) => u.id !== id);
    saveUsers(updated);
    showToast(`Usuário "${name}" excluído.`, "success");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      showToast("Nome e e-mail são obrigatórios.", "warning");
      return;
    }

    const initials =
      form.name
        .split(" ")
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("")
        .slice(0, 2) || "CT";

    if (editingUser) {
      const updated = users.map((u) =>
        u.id === editingUser.id ? { ...u, ...form, avatarInitials: initials } : u
      );
      saveUsers(updated);
      showToast(`Usuário "${form.name}" atualizado.`, "success");
    } else {
      const newUser: User = {
        id: `usr_${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        unitId: "unit_001",
        unitName: "Unidade Matriz",
        avatarInitials: initials,
        status: form.status,
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, newUser]);
      showToast(`Usuário "${form.name}" cadastrado.`, "success");
    }
    setIsModalOpen(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Gestão de Usuários</h2>
          <p className="text-sm text-texto-secundario mt-1">
            Gerencie acessos, níveis de permissão e operadores da planta industrial.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 bg-brasa text-carvao-profundo font-bold px-4 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo Usuário
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-carvao-profundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Usuário</th>
                <th className="px-4 py-3 font-semibold">E-mail</th>
                <th className="px-4 py-3 font-semibold">Cargo / Nível</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-texto-secundario">
                    Nenhum usuário cadastrado no momento.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-superficie/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-madeira-clara flex items-center justify-center font-bold text-texto text-xs shadow-sm">
                          {user.avatarInitials || user.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-sm text-texto">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-texto-secundario">{user.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {user.role === "admin" ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-ambar" />
                        ) : (
                          <UserCog className="w-3.5 h-3.5 text-texto-secundario" />
                        )}
                        <span className="text-xs font-medium text-texto">
                          {USER_ROLE_LABELS[user.role] ?? user.role}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {user.status === "active" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-verde-ambiental bg-verde-ambiental/10 px-2 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-texto-secundario bg-texto-secundario/10 px-2 py-1 rounded-full">
                          <XCircle className="w-3 h-3" /> Inativo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(user)}
                          className="p-1.5 hover:bg-superficie rounded-lg text-texto-secundario hover:text-texto transition-colors cursor-pointer"
                          title="Editar usuário"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user.id, user.name)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-500 transition-colors cursor-pointer"
                          title="Excluir usuário"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cadastro/Edição */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto">
                  {editingUser ? "Editar Usuário" : "Novo Usuário"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: João da Silva"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    E-mail Corporativo *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Ex: joao.silva@carvotrack.com"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Cargo / Perfil
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    >
                      <option value="admin">Administrador</option>
                      <option value="gestor">Gestor</option>
                      <option value="engenheiro">Engenheiro</option>
                      <option value="operador">Operador</option>
                      <option value="logistica">Logística</option>
                      <option value="visualizador">Visualizador</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as "active" | "inactive" })
                      }
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                    >
                      <option value="active">Ativo</option>
                      <option value="inactive">Inativo</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada hover:bg-superficie cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Salvar
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
