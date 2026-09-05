"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Download, Trash2, ShieldCheck } from "lucide-react";
import { showToast } from "@/lib/toast";

interface SystemLog {
  id: string;
  date: string;
  time: string;
  user: string;
  action: string;
  module: "Fornos" | "Produção" | "Estoque" | "Segurança" | "Sistema";
  details: string;
}

const INITIAL_LOGS: SystemLog[] = [
  {
    id: "log-1",
    date: new Date().toISOString().split("T")[0],
    time: "08:15",
    user: "Carlos Silva (Operador)",
    action: "Início de Carbonização",
    module: "Produção",
    details: "Ciclo iniciado no Forno F-01 com Lote LOT-2025-084.",
  },
  {
    id: "log-2",
    date: new Date().toISOString().split("T")[0],
    time: "08:42",
    user: "Sistema Telemetria",
    action: "Ajuste de Fluxo de Ar",
    module: "Fornos",
    details: "Válvula de controle do Forno F-03 regulada para 65%.",
  },
  {
    id: "log-3",
    date: new Date().toISOString().split("T")[0],
    time: "09:10",
    user: "Mariana Souza (Gerente)",
    action: "Recebimento de Madeira",
    module: "Estoque",
    details: "Entrada de 42.5m³ de Eucalipto Citriodora registrada.",
  },
  {
    id: "log-4",
    date: new Date().toISOString().split("T")[0],
    time: "10:05",
    user: "Admin",
    action: "Exportação de Backup",
    module: "Segurança",
    details: "Snapshot do banco de dados baixado com sucesso.",
  },
  {
    id: "log-5",
    date: new Date().toISOString().split("T")[0],
    time: "11:30",
    user: "Sistema Monitoramento",
    action: "Calibração de Sensores",
    module: "Sistema",
    details: "Termopares do setor Norte recalibrados com desvio < 0.2°C.",
  },
];

export function LogsTab() {
  const [logs, setLogs] = useState<SystemLog[]>(() => {
    if (typeof window === "undefined") return INITIAL_LOGS;
    try {
      const stored = localStorage.getItem("carvotrack_audit_logs");
      return stored ? JSON.parse(stored) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState<string>("Todos");

  const saveLogs = (newLogs: SystemLog[]) => {
    setLogs(newLogs);
    try {
      localStorage.setItem("carvotrack_audit_logs", JSON.stringify(newLogs));
    } catch {
      // ignore
    }
  };

  const handleClearLogs = () => {
    if (window.confirm("Deseja realmente limpar todos os logs de auditoria?")) {
      saveLogs([]);
      showToast("Logs de auditoria limpos com sucesso.", "info");
    }
  };

  const handleExportLogs = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `carvotrack_logs_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast("Logs exportados com sucesso!", "success");
    } catch {
      showToast("Erro ao exportar logs.", "error");
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.module.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesModule = selectedModule === "Todos" || log.module === selectedModule;

    return matchesSearch && matchesModule;
  });

  const modules = ["Todos", "Produção", "Fornos", "Estoque", "Segurança", "Sistema"];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Logs e Auditoria</h2>
          <p className="text-sm text-texto-secundario mt-1">Histórico completo de ações realizadas no sistema.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-2 px-3 py-2 bg-superficie-elevada border border-madeira/50 rounded-xl text-xs font-semibold text-texto hover:bg-superficie transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar JSON
          </button>
          <button
            onClick={handleClearLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold hover:bg-red-500/20 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-texto-secundario absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar nos logs por usuário, ação ou detalhe..."
            className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl pl-9 pr-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-texto-secundario mr-1 shrink-0" />
          {modules.map((mod) => (
            <button
              key={mod}
              onClick={() => setSelectedModule(mod)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedModule === mod
                  ? "bg-brasa text-fundo font-bold shadow-sm"
                  : "bg-superficie-elevada text-texto-secundario hover:text-texto border border-madeira/30"
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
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
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-texto-secundario">
                    <div className="flex flex-col items-center gap-2">
                      <ShieldCheck className="w-8 h-8 text-texto-secundario/40" />
                      <span>Nenhum log encontrado para os critérios selecionados.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-fundo/20 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-xs font-semibold text-texto block">{log.date}</span>
                      <span className="text-[11px] text-texto-secundario">{log.time}</span>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-texto whitespace-nowrap">{log.user}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-texto whitespace-nowrap">{log.action}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-[10px] font-bold text-brasa bg-brasa/10 px-2 py-0.5 rounded border border-brasa/20 uppercase tracking-wider">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-texto-secundario max-w-md truncate">{log.details}</td>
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
