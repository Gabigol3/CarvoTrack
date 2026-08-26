"use client";

import { motion } from "framer-motion";
import { FileText, Search, Filter } from "lucide-react";

export function LogsTab() {
  const logs = [
    { id: 1, date: "26/08/2026", time: "19:45:12", user: "Gabriel Ramos", action: "Criou novo lote", module: "Lotes", details: "Lote LOT-0043 (Eucalipto Urograndis)" },
    { id: 2, date: "26/08/2026", time: "18:22:05", user: "Sistema Automático", action: "Alerta de temperatura", module: "Monitoramento", details: "Forno 02 excedeu 450°C" },
    { id: 3, date: "26/08/2026", time: "14:10:00", user: "Carlos Silva", action: "Iniciou carbonização", module: "Fornos", details: "Forno 05 alterado para Produzindo" },
    { id: 4, date: "25/08/2026", time: "09:05:33", user: "Gabriel Ramos", action: "Alterou configurações", module: "Segurança", details: "Ativou backup automático" },
    { id: 5, date: "25/08/2026", time: "08:00:11", user: "Ana Paula", action: "Login realizado", module: "Autenticação", details: "IP 192.168.1.100" },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Logs e Auditoria</h2>
        <p className="text-sm text-texto-secundario mt-1">Histórico completo de ações realizadas no sistema.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-texto-secundario absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Buscar nos logs..." 
            className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:border-brasa"
          />
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-superficie-elevada border border-madeira/50 rounded-xl text-sm font-semibold hover:bg-superficie transition-colors">
          <Filter className="w-4 h-4" /> Filtros
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-fundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Data / Hora</th>
                <th className="px-4 py-3 font-semibold">Usuário</th>
                <th className="px-4 py-3 font-semibold">Ação</th>
                <th className="px-4 py-3 font-semibold">Módulo</th>
                <th className="px-4 py-3 font-semibold">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-fundo/20 transition-colors">
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-texto block">{log.date}</span>
                    <span className="text-xs text-texto-secundario">{log.time}</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-texto">{log.user}</td>
                  <td className="px-4 py-3 text-sm text-texto">{log.action}</td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] font-bold text-brasa bg-brasa/10 px-2 py-1 rounded border border-brasa/20 uppercase tracking-wider">
                      {log.module}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-texto-secundario">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
