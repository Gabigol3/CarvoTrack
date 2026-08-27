"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Search, Filter } from "lucide-react";

export function LogsTab() {
  const [logs] = useState<any[]>([]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Logs e Auditoria</h2>
        <p className="text-sm text-texto-secundario mt-1">HistÃ³rico completo de aÃ§Ãµes realizadas no sistema.</p>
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
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-superficie-elevada border border-madeira/50 rounded-xl text-sm font-semibold hover:bg-superficie transition-colors">
          <Filter className="w-4 h-4" /> Filtros
        </button>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-fundo/50 border-b border-madeira/30 text-xs text-texto-secundario uppercase">
                <th className="px-4 py-3 font-semibold">Data / Hora</th>
                <th className="px-4 py-3 font-semibold">UsuÃ¡rio</th>
                <th className="px-4 py-3 font-semibold">AÃ§Ã£o</th>
                <th className="px-4 py-3 font-semibold">MÃ³dulo</th>
                <th className="px-4 py-3 font-semibold">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/30">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-texto-secundario">
                    Nenhum log registrado no momento.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}


