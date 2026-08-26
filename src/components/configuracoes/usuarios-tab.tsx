"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, UserCog, Trash2, Edit2, ShieldAlert, CheckCircle2, XCircle } from "lucide-react";

export function UsuariosTab() {
  const [users] = useState([
    { id: 1, name: "Gabriel Ramos", email: "gabriel@carvotrack.com", role: "Super Administrador", status: "ativo" },
    { id: 2, name: "Carlos Silva", email: "carlos@carvotrack.com", role: "Supervisor", status: "ativo" },
    { id: 3, name: "Ana Paula", email: "ana@carvotrack.com", role: "Operadora", status: "ativo" },
    { id: 4, name: "João Pedro", email: "joao@carvotrack.com", role: "Visitante", status: "inativo" },
  ]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Gestão de Usuários</h2>
          <p className="text-sm text-texto-secundario mt-1">Gerencie acessos, cargos e permissões do sistema.</p>
        </div>
        <button className="flex items-center justify-center gap-2 bg-brasa text-fundo font-bold px-4 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Plus className="w-4 h-4" />
          Novo Usuário
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-fundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Usuário</th>
                <th className="px-4 py-3 font-semibold">E-mail</th>
                <th className="px-4 py-3 font-semibold">Cargo/Nível</th>
                <th className="px-4 py-3 font-semibold text-center">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-fundo/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-madeira-clara flex items-center justify-center font-bold text-texto-secundario text-xs">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-semibold text-sm text-texto">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-texto-secundario">{user.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {user.role === "Super Administrador" ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-ambar" />
                      ) : (
                        <UserCog className="w-3.5 h-3.5 text-texto-secundario" />
                      )}
                      <span className="text-xs font-medium text-texto">{user.role}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {user.status === "ativo" ? (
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
                      <button className="p-1.5 hover:bg-superficie rounded-lg text-texto-secundario hover:text-texto transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 hover:bg-red-500/10 rounded-lg text-texto-secundario hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
