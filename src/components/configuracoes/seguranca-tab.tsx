"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { DownloadCloud, UploadCloud, ShieldCheck, KeyRound, MonitorX, HardDrive } from "lucide-react";

export function SegurancaTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Backup e SeguranÃ§a</h2>
        <p className="text-sm text-texto-secundario mt-1">Gerencie a integridade dos dados e o acesso Ã  sua conta.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">ProteÃ§Ã£o de Dados</h3>
          
          <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-verde-ambiental/10 text-verde-ambiental"><ShieldCheck className="w-5 h-5" /></div>
              <div>
                <h4 className="text-sm font-bold text-texto">Backup AutomÃ¡tico DiÃ¡rio</h4>
                <p className="text-[11px] text-texto-secundario">Ãšltimo backup: Hoje Ã s 03:00 AM</p>
              </div>
            </div>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="text-xs font-bold px-3 py-1.5 border border-madeira/50 rounded-lg hover:bg-superficie transition-colors">
              Configurar
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-superficie border border-madeira/30 hover:border-brasa hover:text-brasa transition-all group">
              <DownloadCloud className="w-6 h-6 text-texto-secundario group-hover:text-brasa" />
              <span className="text-xs font-bold text-texto text-center">Fazer Backup Manual (Download)</span>
            </button>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-superficie border border-madeira/30 hover:border-brasa hover:text-brasa transition-all group">
              <UploadCloud className="w-6 h-6 text-texto-secundario group-hover:text-brasa" />
              <span className="text-xs font-bold text-texto text-center">Restaurar Banco de Dados</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Credenciais e SessÃµes</h3>
          
          <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-ambar/10 text-ambar"><KeyRound className="w-5 h-5" /></div>
              <div>
                <h4 className="text-sm font-bold text-texto">Alterar Senha</h4>
                <p className="text-[11px] text-texto-secundario">Atualizada hÃ¡ 45 dias</p>
              </div>
            </div>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="text-xs font-bold px-3 py-1.5 bg-superficie border border-madeira/50 rounded-lg hover:bg-madeira-clara/20 transition-colors">
              Alterar
            </button>
          </div>

          <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-red-500/10 text-red-500"><MonitorX className="w-5 h-5" /></div>
              <div>
                <h4 className="text-sm font-bold text-red-500">Encerrar SessÃµes</h4>
                <p className="text-[11px] text-red-400">Existem 3 sessÃµes ativas neste momento</p>
              </div>
            </div>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="text-xs font-bold px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
              Deslogar Todos
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


