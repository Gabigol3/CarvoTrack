"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  Users,
  Plus,
  Search,
  Shield,
  CheckCircle2,
  Mail,
  UserCheck,
  Building2,
  Lock,
  Check,
  X,
  Edit2,
  Trash2,
  Flame,
  FileText,
  Boxes,
  Cpu,
  Truck,
  Settings,
  ShieldAlert,
  ArrowRightLeft,
  Sparkles,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS, type User, type UserRole } from "@/types/user";
import {
  ROLE_DETAILS,
  PERMISSION_ITEMS,
  hasPermission,
  canManageUsers,
} from "@/lib/permissions";
import { showToast } from "@/lib/toast";
import { ServerPagination } from "@/components/shared/pagination";
import { toggleUserStatusAction } from "@/actions/users";
import { UserX } from "lucide-react";

const ROLE_ICONS: Record<UserRole, React.ElementType> = {
  admin: ShieldAlert,
  gestor: FileText,
  engenheiro: Cpu,
  operador: Flame,
  logistica: Truck,
  visualizador: Users,
};

export default function UsuariosPage() {
  const {
    user: currentUser,
    users,
    switchUser,
    addUser,
    updateUser,
    deleteUser,
    refreshUsersFromDb,
  } = useAuth();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form State
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "operador" as UserRole,
    unitName: "Unidade Matriz (Curvelo/MG)",
    status: "active" as "active" | "inactive",
  });

  const isCurrentUserAdmin = canManageUsers(currentUser?.role);

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.unitName.toLowerCase().includes(search.toLowerCase()) ||
      USER_ROLE_LABELS[u.role].toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // KPIs
  const operatorsCount = users.filter((u) => u.role === "operador").length;
  const managersCount = users.filter((u) => u.role === "gestor" || u.role === "admin").length;
  const engineersCount = users.filter((u) => u.role === "engenheiro").length;
  const logisticsCount = users.filter((u) => u.role === "logistica").length;

  const handleOpenAdd = () => {
    setEditingUser(null);
    setForm({
      name: "",
      email: "",
      role: "operador",
      unitName: "Unidade Matriz (Curvelo/MG)",
      status: "active",
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (u: User) => {
    setEditingUser(u);
    setForm({
      name: u.name,
      email: u.email,
      role: u.role,
      unitName: u.unitName,
      status: u.status,
    });
    setIsAddModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      showToast("Preencha o nome e e-mail do usuário.", "warning");
      return;
    }

    if (editingUser) {
      const updated: User = {
        ...editingUser,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        unitName: form.unitName.trim(),
        status: form.status,
      };
      const res = await updateUser(updated);
      if (res.success) {
        showToast(`Usuário "${updated.name}" atualizado no banco de dados!`, "success");
        setIsAddModalOpen(false);
      } else {
        showToast(res.error || "Erro ao atualizar usuário no banco de dados.", "error");
      }
    } else {
      const res = await addUser({
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        unitId: "",
        unitName: form.unitName.trim(),
        avatarInitials: form.name
          .split(" ")
          .map((n) => n[0]?.toUpperCase() ?? "")
          .join("")
          .slice(0, 2),
        status: form.status,
      });
      if (res.success && res.user) {
        showToast(`Novo usuário "${res.user.name}" cadastrado e salvo no banco!`, "success");
        setIsAddModalOpen(false);
      } else {
        showToast(res.error || "Erro ao cadastrar usuário no banco de dados.", "error");
      }
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (confirm(`Deseja realmente remover o usuário "${name}"?`)) {
      const success = await deleteUser(userId);
      if (success) {
        showToast(`Usuário "${name}" removido do sistema.`, "success");
      }
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: "active" | "inactive", name: string) => {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    const res = await toggleUserStatusAction(userId, nextStatus);
    if (res.success) {
      showToast(
        nextStatus === "active"
          ? `Acesso do colaborador "${name}" reativado com sucesso.`
          : `Acesso do colaborador "${name}" suspenso.`,
        nextStatus === "active" ? "success" : "warning"
      );
      await refreshUsersFromDb();
    } else {
      showToast(res.error || "Erro ao atualizar status do usuário.", "error");
    }
  };

  const handleSwitchUser = (userId: string) => {
    switchUser(userId);
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Gestão de Usuários & Acessos (RBAC)"
          description="Controle de operadores, gerentes, engenheiros e políticas de permissões do sistema CarvoTrack."
        />
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo font-bold text-sm shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo Usuário
        </button>
      </div>

      {/* Simulator / Active User Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-superficie via-superficie-elevada to-superficie border border-brasa/30 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brasa/20 text-brasa font-black border border-brasa/40 text-base shadow-sm">
            {currentUser?.avatarInitials ?? "CT"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider font-bold text-texto-secundario">
                Sessão Ativa:
              </span>
              <span className="text-base font-black text-texto">{currentUser?.name ?? "Usuário"}</span>
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full text-xs font-bold border",
                  ROLE_DETAILS[currentUser?.role || "operador"].badgeBg,
                  ROLE_DETAILS[currentUser?.role || "operador"].badgeColor,
                  ROLE_DETAILS[currentUser?.role || "operador"].badgeBorder
                )}
              >
                {USER_ROLE_LABELS[currentUser?.role || "operador"]}
              </span>
            </div>
            <p className="text-xs text-texto-secundario mt-0.5 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-madeira-clara" />
              {currentUser?.unitName ?? "Unidade Matriz"} •{" "}
              <span className="text-verde-ambiental font-semibold">
                {currentUser?.role === "gestor" || currentUser?.role === "admin"
                  ? "Pode emitir relatórios oficiais"
                  : currentUser?.role === "operador"
                  ? "Restrito: apenas cadastro de lotes e acompanhamento"
                  : "Acesso técnico especializado"}
              </span>
            </p>
          </div>
        </div>

        {/* Quick Switch Dropdown */}
        <div className="flex items-center gap-3 bg-carvao-profundo/60 p-2.5 rounded-xl border border-madeira/50">
          <ArrowRightLeft className="w-4 h-4 text-brasa shrink-0" />
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-texto-secundario">
              Simular Acesso Como:
            </span>
            <select
              value={currentUser?.id ?? ""}
              onChange={(e) => handleSwitchUser(e.target.value)}
              className="bg-transparent text-xs font-bold text-texto outline-none cursor-pointer hover:text-brasa transition-colors"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id} className="bg-carvao text-texto">
                  {u.name} — {USER_ROLE_LABELS[u.role]} ({u.unitName.split(" ")[0]})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Total de Usuários</span>
            <Users className="w-5 h-5 text-brasa" />
          </div>
          <span className="text-3xl font-black text-texto">{users.length}</span>
          <span className="text-xs text-verde-ambiental font-semibold mt-2">
            {users.filter((u) => u.status === "active").length} ativos no sistema
          </span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Operadores de Pátio</span>
            <Flame className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-3xl font-black text-emerald-400">{operatorsCount}</span>
          <span className="text-xs text-texto-secundario mt-2">Cadastro de lotes & pesagens</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Gestão & Emissão</span>
            <FileText className="w-5 h-5 text-brasa" />
          </div>
          <span className="text-3xl font-black text-brasa">{managersCount}</span>
          <span className="text-xs text-texto-secundario mt-2">Permissão de Relatórios Oficiais</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Engenharia & Logística</span>
            <Cpu className="w-5 h-5 text-sky-400" />
          </div>
          <span className="text-3xl font-black text-sky-400">{engineersCount + logisticsCount}</span>
          <span className="text-xs text-texto-secundario mt-2">IoT, telemetria e expedição</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Todos os Cargos" },
            { id: "admin", label: "Administradores" },
            { id: "gestor", label: "Gestores / Gerentes" },
            { id: "engenheiro", label: "Engenheiros" },
            { id: "operador", label: "Operadores" },
            { id: "logistica", label: "Logística" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setRoleFilter(cat.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                roleFilter === cat.id
                  ? "bg-brasa text-carvao-profundo font-bold shadow-sm"
                  : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-texto-secundario" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, e-mail, cargo ou unidade..."
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-texto-secundario">
              Quadro de Colaboradores & Perfis Ativos
            </h3>
            <p className="text-xs text-texto-secundario mt-0.5">
              Clique em <strong>Simular Acesso</strong> para testar a interface sob a perspectiva de qualquer cargo.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Usuário</th>
                <th className="pb-3">Cargo / Função</th>
                <th className="pb-3">Unidade / Setor</th>
                <th className="pb-3">Permissão Principal</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Ações de Acesso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {paginatedUsers.map((u) => {
                const isCurrent = currentUser?.id === u.id;
                const roleMeta = ROLE_DETAILS[u.role] || ROLE_DETAILS.operador;
                const RoleIcon = ROLE_ICONS[u.role] || Users;

                return (
                  <tr
                    key={u.id}
                    className={cn(
                      "transition-colors",
                      isCurrent
                        ? "bg-brasa/5 hover:bg-brasa/10"
                        : "hover:bg-superficie-elevada/40"
                    )}
                  >
                    <td className="py-3.5 flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold border text-xs",
                          isCurrent
                            ? "bg-brasa text-carvao-profundo border-brasa font-black ring-2 ring-brasa/40"
                            : "bg-superficie-elevada text-texto border-madeira/60"
                        )}
                      >
                        {u.avatarInitials}
                      </div>
                      <div>
                        <p className="font-bold text-texto flex items-center gap-1.5">
                          {u.name}
                          {isCurrent && (
                            <span className="px-1.5 py-0.2 bg-brasa/20 text-brasa text-[9px] font-black rounded-sm uppercase tracking-wider">
                              Você
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-texto-secundario flex items-center gap-1">
                          <Mail className="w-3 h-3 text-madeira-clara" /> {u.email}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border",
                          roleMeta.badgeBg,
                          roleMeta.badgeColor,
                          roleMeta.badgeBorder
                        )}
                      >
                        <RoleIcon className="w-3 h-3 shrink-0" />
                        {USER_ROLE_LABELS[u.role]}
                      </span>
                    </td>

                    <td className="py-3.5 text-texto-secundario font-medium">
                      {u.unitName}
                    </td>

                    <td className="py-3.5 text-texto">
                      {u.role === "operador" ? (
                        <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                          <Boxes className="w-3.5 h-3.5" /> Cadastro de Lotes
                        </span>
                      ) : u.role === "gestor" || u.role === "admin" ? (
                        <span className="text-[11px] text-brasa font-semibold flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" /> Emissão de Relatórios
                        </span>
                      ) : u.role === "engenheiro" ? (
                        <span className="text-[11px] text-sky-400 font-semibold flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5" /> Telemetria & Fornos
                        </span>
                      ) : (
                        <span className="text-[11px] text-purple-400 font-semibold flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" /> Pátio & Frotas
                        </span>
                      )}
                    </td>

                    <td className="py-3.5">
                      {u.status === "active" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-verde-ambiental font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-texto-secundario">
                          Inativo
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isCurrent ? (
                          <span className="px-3 py-1.5 rounded-xl bg-brasa/15 text-brasa font-bold text-[11px] border border-brasa/30 inline-flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5" /> Usuário Atual
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSwitchUser(u.id)}
                            className="px-3 py-1.5 rounded-xl bg-superficie-elevada hover:bg-brasa hover:text-carvao-profundo text-texto text-[11px] font-bold border border-madeira/50 hover:border-brasa transition-all cursor-pointer inline-flex items-center gap-1 shadow-sm"
                            title="Trocar para a sessão deste usuário"
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            Simular Acesso
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleOpenEdit(u)}
                          className="p-1.5 hover:bg-superficie-elevada rounded-lg text-texto-secundario hover:text-texto transition-colors cursor-pointer border border-transparent hover:border-madeira/50"
                          title="Editar cargo e dados do usuário"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u.id, u.status, u.name)}
                          disabled={isCurrent}
                          className={cn(
                            "p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed",
                            u.status === "active"
                              ? "hover:bg-amber-500/10 text-texto-secundario hover:text-amber-400"
                              : "hover:bg-verde-ambiental/10 text-amber-400 hover:text-verde-ambiental"
                          )}
                          title={u.status === "active" ? "Suspender acesso do colaborador" : "Reativar acesso do colaborador"}
                        >
                          {u.status === "active" ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          disabled={isCurrent || (u.role === "admin" && users.filter((x) => x.role === "admin").length <= 1)}
                          className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-400 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Excluir usuário"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Paginação da Tabela de Usuários */}
        <div className="mt-4">
          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(filteredUsers.length / pageSize) || 1}
            totalItems={filteredUsers.length}
            pageSize={pageSize}
            onPageChange={(p) => setCurrentPage(p)}
            onPageSizeChange={(ps) => {
              setPageSize(ps);
              setCurrentPage(1);
            }}
            pageSizeOptions={[5, 10, 20, 50]}
          />
        </div>
      </div>

      {/* Matriz Visual de Permissões por Cargo (RBAC) */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 gap-6">
        <div className="flex flex-col gap-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-texto-secundario flex items-center gap-2">
            <Shield className="w-4 h-4 text-brasa" />
            Matriz de Permissões e Regras de Negócio por Cargo
          </h3>
          <p className="text-xs text-texto-secundario">
            Visão detalhada do que cada cargo da operação tem autorização para executar no CarvoTrack.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
                <th className="pb-3 px-3">Funcionalidade / Módulo</th>
                <th className="pb-3 px-3 text-center">Operador</th>
                <th className="pb-3 px-3 text-center">Gerente / Gestor</th>
                <th className="pb-3 px-3 text-center">Engenheiro</th>
                <th className="pb-3 px-3 text-center">Logística</th>
                <th className="pb-3 px-3 text-center">Administrador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {PERMISSION_ITEMS.map((item) => {
                const allowOperador = hasPermission("operador", item.id);
                const allowGestor = hasPermission("gestor", item.id);
                const allowEngenheiro = hasPermission("engenheiro", item.id);
                const allowLogistica = hasPermission("logistica", item.id);
                const allowAdmin = hasPermission("admin", item.id);

                return (
                  <tr key={item.id} className="hover:bg-superficie-elevada/30 transition-colors">
                    <td className="py-3 px-3">
                      <p className="font-bold text-texto">{item.label}</p>
                      <p className="text-[11px] text-texto-secundario">{item.description}</p>
                    </td>

                    {/* Operador */}
                    <td className="py-3 px-3 text-center">
                      {allowOperador ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-black">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-madeira/20 text-texto-secundario">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    {/* Gestor */}
                    <td className="py-3 px-3 text-center">
                      {allowGestor ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-brasa/20 text-brasa font-black">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-madeira/20 text-texto-secundario">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    {/* Engenheiro */}
                    <td className="py-3 px-3 text-center">
                      {allowEngenheiro ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 font-black">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-madeira/20 text-texto-secundario">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    {/* Logística */}
                    <td className="py-3 px-3 text-center">
                      {allowLogistica ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 font-black">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-madeira/20 text-texto-secundario">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>

                    {/* Administrador */}
                    <td className="py-3 px-3 text-center">
                      {allowAdmin ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-black">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-madeira/20 text-texto-secundario">
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Informative Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {/* Operador */}
          <div className="p-4 rounded-xl bg-superficie-elevada border border-emerald-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-texto text-xs uppercase tracking-wider">
                  Operador de Campo
                </h4>
              </div>
              <p className="text-xs text-texto-secundario leading-relaxed mb-3">
                Foco no chão de fábrica: registra lotes de madeira recebidos no pátio e acompanha a queima dos fornos.
              </p>
              <div className="flex flex-col gap-1 text-[11px]">
                <span className="text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Cadastrar novos lotes de madeira
                </span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Visualizar telemetria dos fornos
                </span>
                <span className="text-red-400/80 flex items-center gap-1">
                  <X className="w-3 h-3" /> Bloqueado para emitir relatórios
                </span>
              </div>
            </div>
          </div>

          {/* Gestor */}
          <div className="p-4 rounded-xl bg-superficie-elevada border border-brasa/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-brasa" />
                <h4 className="font-bold text-texto text-xs uppercase tracking-wider">
                  Gerente / Gestor
                </h4>
              </div>
              <p className="text-xs text-texto-secundario leading-relaxed mb-3">
                Liderança da operação: autoridade para emissão de todos os balanços e relatórios oficiais em PDF e Excel.
              </p>
              <div className="flex flex-col gap-1 text-[11px]">
                <span className="text-brasa flex items-center gap-1">
                  <Check className="w-3 h-3" /> Emissão de todos os relatórios
                </span>
                <span className="text-brasa flex items-center gap-1">
                  <Check className="w-3 h-3" /> Gestão de produção e rendimento
                </span>
                <span className="text-brasa flex items-center gap-1">
                  <Check className="w-3 h-3" /> Gestão de pedidos e encomendas
                </span>
              </div>
            </div>
          </div>

          {/* Engenheiro */}
          <div className="p-4 rounded-xl bg-superficie-elevada border border-sky-500/30 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Cpu className="w-4 h-4 text-sky-400" />
                <h4 className="font-bold text-texto text-xs uppercase tracking-wider">
                  Engenheiro / Qualidade
                </h4>
              </div>
              <p className="text-xs text-texto-secundario leading-relaxed mb-3">
                Responsável técnico: calibração de sensores IoT, análise de curvas térmicas e balanço de carbono ESG.
              </p>
              <div className="flex flex-col gap-1 text-[11px]">
                <span className="text-sky-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Calibração de termopares IoT
                </span>
                <span className="text-sky-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Configuração de fornos
                </span>
                <span className="text-sky-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Análise gravimétrica e pirólise
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Add/Edit User */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-base font-bold text-texto flex items-center gap-2">
                  <Users className="w-4 h-4 text-brasa" />
                  {editingUser ? "Editar Usuário / Cargo" : "Novo Colaborador"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveUser} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Carlos Mendes"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3.5 py-2.5 text-xs text-texto placeholder:text-texto-secundario focus:border-brasa focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    E-mail de Acesso *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Ex: carlos.mendes@carvotrack.com"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3.5 py-2.5 text-xs text-texto placeholder:text-texto-secundario focus:border-brasa focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Cargo / Função *
                    </label>
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none cursor-pointer"
                    >
                      <option value="operador">Operador (Campo)</option>
                      <option value="gestor">Gestor (Relatórios)</option>
                      <option value="engenheiro">Engenheiro</option>
                      <option value="logistica">Logística</option>
                      <option value="admin">Administrador</option>
                      <option value="visualizador">Visualizador</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-texto-secundario mb-1">
                      Status do Acesso
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as "active" | "inactive" })
                      }
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none cursor-pointer"
                    >
                      <option value="active">Ativo</option>
                      <option value="inactive">Inativo</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Unidade / Setor de Trabalho
                  </label>
                  <input
                    type="text"
                    value={form.unitName}
                    onChange={(e) => setForm({ ...form, unitName: e.target.value })}
                    placeholder="Ex: Setor A — Bateria Norte"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3.5 py-2.5 text-xs text-texto placeholder:text-texto-secundario focus:border-brasa focus:outline-none transition-colors"
                  />
                </div>

                <div className="p-3 rounded-xl bg-superficie-elevada/60 border border-madeira/30 text-[11px] text-texto-secundario">
                  <div className="flex items-center gap-1.5 font-bold text-texto mb-1">
                    <Info className="w-3.5 h-3.5 text-brasa" />
                    Permissões para {USER_ROLE_LABELS[form.role]}:
                  </div>
                  {ROLE_DETAILS[form.role]?.description}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada hover:bg-superficie transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Salvar Usuário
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
