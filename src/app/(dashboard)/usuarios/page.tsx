"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  Users,
  Plus,
  Search,
  Shield,
  CheckCircle2,
  Mail,
  MoreVertical,
  KeyRound,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { showToast } from "@/lib/toast";

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "engineer" | "operator" | "logistics";
  roleLabel: string;
  unit: string;
  status: "active" | "inactive";
  lastLogin: string;
  twoFactorEnabled: boolean;
}

const USERS_LIST: SystemUser[] = [
  {
    id: "user-1",
    name: "Gabri",
    email: "gabri@carvotrack.com",
    role: "admin",
    roleLabel: "Administrador Geral",
    unit: "Unidade Matriz (Curvelo/MG)",
    status: "active",
    lastLogin: "Agora mesmo",
    twoFactorEnabled: true,
  },
  {
    id: "user-2",
    name: "Carlos Mendes",
    email: "carlos.mendes@carvotrack.com",
    role: "operator",
    roleLabel: "Operador de Bateria",
    unit: "Setor A — Bateria Norte",
    status: "active",
    lastLogin: "Hoje às 14:10",
    twoFactorEnabled: true,
  },
  {
    id: "user-3",
    name: "Dra. Ana Paula Reis",
    email: "ana.reis@carvotrack.com",
    role: "engineer",
    roleLabel: "Engenheira Química & Qualidade",
    unit: "Laboratório Central",
    status: "active",
    lastLogin: "Hoje às 11:30",
    twoFactorEnabled: true,
  },
  {
    id: "user-4",
    name: "Roberto Lima",
    email: "roberto.lima@carvotrack.com",
    role: "operator",
    roleLabel: "Operador de Bateria",
    unit: "Setor B — Bateria Leste",
    status: "active",
    lastLogin: "Ontem às 17:00",
    twoFactorEnabled: false,
  },
  {
    id: "user-5",
    name: "Juliana Duarte",
    email: "juliana.duarte@carvotrack.com",
    role: "logistics",
    roleLabel: "Gerente de Logística & Pátio",
    unit: "Balança e Expedição",
    status: "active",
    lastLogin: "24/08/2026",
    twoFactorEnabled: true,
  },
];

export default function UsuariosPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filteredUsers = USERS_LIST.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.roleLabel.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Gestão de Usuários & Acessos"
          description="Controle de operadores, engenheiros, técnicos de balança e permissões de segurança."
        />
        <Link
          href="/configuracoes"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-fundo font-bold text-sm shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all"
        >
          <Plus className="w-4 h-4" />
          Gerenciar no Painel Geral
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Total de Usuários</span>
            <Users className="w-5 h-5 text-brasa" />
          </div>
          <span className="text-3xl font-black text-texto">{USERS_LIST.length}</span>
          <span className="text-xs text-verde-ambiental font-semibold mt-2">100% com acesso ativo</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Operadores em Turno</span>
            <Building2 className="w-5 h-5 text-ambar" />
          </div>
          <span className="text-3xl font-black text-texto">2</span>
          <span className="text-xs text-texto-secundario mt-2">Setores A e B em supervisão</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Segurança 2FA</span>
            <KeyRound className="w-5 h-5 text-verde-ambiental" />
          </div>
          <span className="text-3xl font-black text-verde-ambiental">80%</span>
          <span className="text-xs text-texto-secundario mt-2">4 de 5 usuários protegidos</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Auditoria & Logs</span>
            <Shield className="w-5 h-5 text-sky-400" />
          </div>
          <span className="text-3xl font-black text-sky-400">Ativa</span>
          <span className="text-xs text-texto-secundario mt-2">Rastreabilidade por lote</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Todos os Papéis" },
            { id: "admin", label: "Administradores" },
            { id: "engineer", label: "Engenheiros" },
            { id: "operator", label: "Operadores" },
            { id: "logistics", label: "Logística" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setRoleFilter(cat.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                roleFilter === cat.id
                  ? "bg-brasa text-fundo font-bold shadow-sm"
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
            placeholder="Buscar por nome, e-mail ou cargo..."
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Usuário</th>
                <th className="pb-3">Função / Papel</th>
                <th className="pb-3">Unidade / Setor</th>
                <th className="pb-3">Segurança</th>
                <th className="pb-3">Último Acesso</th>
                <th className="pb-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-superficie-elevada/40 transition-colors">
                  <td className="py-3.5 flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30">
                      {u.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-texto">{u.name}</p>
                      <p className="text-[11px] text-texto-secundario flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {u.email}
                      </p>
                    </div>
                  </td>
                  <td className="py-3.5 font-semibold text-texto">
                    <span className="px-2.5 py-1 rounded-full bg-superficie-elevada border border-madeira/50 text-[11px] font-bold text-amber-500">
                      {u.roleLabel}
                    </span>
                  </td>
                  <td className="py-3.5 text-texto-secundario">{u.unit}</td>
                  <td className="py-3.5">
                    {u.twoFactorEnabled ? (
                      <span className="inline-flex items-center gap-1 text-verde-ambiental font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 2FA Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-texto-secundario">
                        2FA Pendente
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-texto-secundario">{u.lastLogin}</td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => showToast(`Usuário ${u.name}: Acesso ativo na unidade ${u.unit}`, "info")}
                      className="text-texto-secundario hover:text-brasa p-1 rounded transition-colors cursor-pointer"
                      title="Ver status"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
