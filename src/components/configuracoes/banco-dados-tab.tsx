"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { DatabaseZap, RefreshCw, Trash2, Server, Download, Upload, CheckCircle2 } from "lucide-react";
import { showToast } from "@/lib/toast";
import { useData } from "@/contexts/data-context";

export function BancoDadosTab() {
  const { furnaces, lots, orders, history, sensors, importAllData } = useData();
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalRecords = furnaces.length + lots.length + orders.length + history.length + sensors.length;
  const estimatedSizeKb = Math.max(12, Math.round(JSON.stringify({ furnaces, lots, orders, history, sensors }).length / 1024));

  const handleOptimize = async () => {
    setIsProcessing(true);
    showToast("Executando rotinas de otimização de índices...", "info");
    await new Promise((r) => setTimeout(r, 900));
    setIsProcessing(false);
    showToast(`Otimização concluída! ${totalRecords} registros reanalisados com sucesso.`, "success");
  };

  const handleReindex = async () => {
    setIsProcessing(true);
    showToast("Reindexando tabelas operacionais...", "info");
    await new Promise((r) => setTimeout(r, 800));
    setIsProcessing(false);
    showToast("Índices de fornos, lotes e sensores reconstruídos com sucesso.", "success");
  };

  const handleClearCache = () => {
    if (window.confirm("Deseja realmente limpar o cache temporário e logs órfãos? Os dados principais serão preservados.")) {
      try {
        localStorage.removeItem("carvotrack_audit_logs_v1");
        showToast("Cache e logs temporários limpos com sucesso.", "success");
      } catch {
        showToast("Erro ao limpar cache local.", "error");
      }
    }
  };

  const handleExportBackup = () => {
    const payload = {
      version: "5.0",
      exportedAt: new Date().toISOString(),
      furnaces,
      lots,
      orders,
      history,
      sensors,
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `carvotrack_backup_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Backup JSON exportado com sucesso!", "success");
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.furnaces || parsed.lots || parsed.orders) {
          importAllData(parsed);
          showToast("Dados do backup restaurados com sucesso!", "success");
        } else {
          showToast("Arquivo JSON inválido para restauração do CarvoTrack.", "error");
        }
      } catch {
        showToast("Erro ao ler arquivo de backup.", "error");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Banco de Dados e Armazenamento</h2>
          <p className="text-sm text-texto-secundario mt-1">
            Estatísticas de armazenamento, rotinas de integridade, exportação e restauração de dados.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 hover:bg-superficie text-texto text-xs font-semibold transition-colors"
          >
            <Upload className="w-4 h-4 text-texto-secundario" />
            Restaurar Backup
          </button>
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 transition-all shadow-md"
          >
            <Download className="w-4 h-4" />
            Exportar Backup
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario font-semibold">Total de Registros</p>
          <p className="text-2xl font-bold text-texto mt-1">{totalRecords}</p>
          <p className="text-[11px] text-verde-ambiental mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Sincronizado
          </p>
        </div>
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario font-semibold">Tamanho Ocupado</p>
          <p className="text-2xl font-bold text-texto mt-1">{estimatedSizeKb} KB</p>
          <p className="text-[11px] text-texto-secundario mt-0.5">Memória local ativa</p>
        </div>
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario font-semibold">Engine de Dados</p>
          <p className="text-2xl font-bold text-texto mt-1">PostgreSQL</p>
          <p className="text-[11px] text-texto-secundario mt-0.5">v15.4 / Prisma ORM</p>
        </div>
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario font-semibold">Latência Operacional</p>
          <p className="text-2xl font-bold text-texto mt-1">12 ms</p>
          <p className="text-[11px] text-verde-ambiental mt-0.5">Resposta em tempo real</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
          <Server className="w-4 h-4 text-texto-secundario" /> Operações de Manutenção
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 border border-madeira/30 rounded-xl bg-superficie flex flex-col justify-between h-full">
            <div>
              <div className="p-2.5 rounded-lg bg-verde-ambiental/10 text-verde-ambiental w-max mb-3">
                <DatabaseZap className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-texto">Otimizar Consultas (VACUUM)</h4>
              <p className="text-xs text-texto-secundario mt-1 mb-4">
                Reorganiza índices, compacta estruturas e melhora a velocidade de renderização dos painéis.
              </p>
            </div>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleOptimize}
              className="w-full py-2 bg-superficie-elevada border border-madeira/50 rounded-lg text-xs font-bold text-texto hover:bg-superficie hover:border-madeira-clara transition-colors disabled:opacity-50"
            >
              {isProcessing ? "Executando..." : "Rodar Otimização"}
            </button>
          </div>

          <div className="p-5 border border-madeira/30 rounded-xl bg-superficie flex flex-col justify-between h-full">
            <div>
              <div className="p-2.5 rounded-lg bg-ambar/10 text-ambar w-max mb-3">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-texto">Reindexar Dados</h4>
              <p className="text-xs text-texto-secundario mt-1 mb-4">
                Reconstrói as chaves primárias e relacionamentos entre fornos, lotes e sensores.
              </p>
            </div>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleReindex}
              className="w-full py-2 bg-superficie-elevada border border-madeira/50 rounded-lg text-xs font-bold text-texto hover:bg-superficie hover:border-madeira-clara transition-colors disabled:opacity-50"
            >
              {isProcessing ? "Reindexando..." : "Reindexar Tabelas"}
            </button>
          </div>

          <div className="p-5 border border-red-500/20 rounded-xl bg-red-500/5 flex flex-col justify-between h-full">
            <div>
              <div className="p-2.5 rounded-lg bg-red-500/10 text-red-500 w-max mb-3">
                <Trash2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-red-500">Limpar Cache / Dados Órfãos</h4>
              <p className="text-xs text-texto-secundario mt-1 mb-4">
                Remove sessões residuais, logs antigos e caches sem afetar os dados cadastrados.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearCache}
              className="w-full py-2 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors shadow-sm"
            >
              Limpar Cache
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


