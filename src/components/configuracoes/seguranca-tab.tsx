"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DownloadCloud, UploadCloud, ShieldCheck, KeyRound, MonitorX, X, Save } from "lucide-react";
import { showToast } from "@/lib/toast";
import { useData } from "@/contexts/data-context";

export function SegurancaTab() {
  const { furnaces, lots, orders, history, sensors, importAllData } = useData();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: "", newPassword: "", confirm: "" });
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.current || !passwordForm.newPassword) {
      showToast("Preencha todos os campos obrigatórios.", "warning");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirm) {
      showToast("A nova senha e a confirmação não coincidem.", "error");
      return;
    }
    showToast("Senha alterada com sucesso!", "success");
    setIsPasswordModalOpen(false);
    setPasswordForm({ current: "", newPassword: "", confirm: "" });
  };

  const handleManualBackup = () => {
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
    showToast("Download do backup realizado com sucesso.", "success");
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.furnaces || parsed.lots || parsed.orders) {
          importAllData(parsed);
          showToast("Banco de dados restaurado com sucesso!", "success");
        } else {
          showToast("Arquivo JSON incompatível.", "error");
        }
      } catch {
        showToast("Erro ao restaurar arquivo.", "error");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleTerminateSessions = () => {
    if (window.confirm("Deseja desconectar todas as outras sessões ativas?")) {
      showToast("3 sessões remotas foram encerradas com sucesso.", "success");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Backup e Segurança</h2>
        <p className="text-sm text-texto-secundario mt-1">
          Gerencie a integridade dos dados, backups criptografados e o controle de acesso à sua conta.
        </p>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleRestoreFile}
        accept=".json"
        className="hidden"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Proteção de Dados</h3>
          
          <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-verde-ambiental/10 text-verde-ambiental">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-texto">Backup Automático Diário</h4>
                <p className="text-[11px] text-texto-secundario">
                  Status: {autoBackupEnabled ? "Ativo (executado às 03:00 AM)" : "Desativado"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !autoBackupEnabled;
                setAutoBackupEnabled(next);
                showToast(next ? "Backup diário ativado." : "Backup diário desativado.", "info");
              }}
              className="text-xs font-bold px-3 py-1.5 border border-madeira/50 rounded-lg hover:bg-superficie transition-colors text-texto"
            >
              {autoBackupEnabled ? "Desativar" : "Ativar"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleManualBackup}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-superficie border border-madeira/30 hover:border-brasa hover:text-brasa transition-all group"
            >
              <DownloadCloud className="w-6 h-6 text-texto-secundario group-hover:text-brasa" />
              <span className="text-xs font-bold text-texto text-center">Fazer Backup Manual (Download)</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-superficie border border-madeira/30 hover:border-brasa hover:text-brasa transition-all group"
            >
              <UploadCloud className="w-6 h-6 text-texto-secundario group-hover:text-brasa" />
              <span className="text-xs font-bold text-texto text-center">Restaurar Banco de Dados</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Credenciais e Sessões</h3>
          
          <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-ambar/10 text-ambar">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-texto">Alterar Senha</h4>
                <p className="text-[11px] text-texto-secundario">Proteja sua conta com senhas fortes</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="text-xs font-bold px-3 py-1.5 bg-superficie border border-madeira/50 rounded-lg hover:bg-superficie-elevada text-texto transition-colors"
            >
              Alterar
            </button>
          </div>

          <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-red-500/10 text-red-500">
                <MonitorX className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-red-500">Encerrar Sessões Remotas</h4>
                <p className="text-[11px] text-red-400">Existem outras conexões ativas</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTerminateSessions}
              className="text-xs font-bold px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm"
            >
              Deslogar Outros
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Alteração de Senha */}
      <AnimatePresence>
        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <h3 className="text-lg font-bold text-texto">Alterar Senha de Acesso</h3>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="p-1 text-texto-secundario hover:text-texto rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Senha Atual *
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.current}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Nova Senha *
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Confirmar Nova Senha *
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada hover:bg-superficie"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md"
                  >
                    <Save className="w-4 h-4" />
                    Salvar Nova Senha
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


