"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  Settings,
  Bell,
  Shield,
  User,
  Database,
  CheckCircle2,
  KeyRound,
  Lock,
  Globe,
  Radio,
  Save
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ConfiguracoesPage() {
  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "security" | "integrations">("profile");
  const [savedMessage, setSavedMessage] = useState(false);

  // Notification toggles
  const [notifyTempAlert, setNotifyTempAlert] = useState(true);
  const [notifyCoolingDone, setNotifyCoolingDone] = useState(true);
  const [notifyBatchCompleted, setNotifyBatchCompleted] = useState(true);
  const [notifyDailyReport, setNotifyDailyReport] = useState(false);

  // Security
  const [twoFactor, setTwoFactor] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Configurações da Plataforma"
        description="Gerencie perfil, preferências de alerta térmico, credenciais de telemetria e segurança."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Menu Lateral */}
        <div className="col-span-1 flex flex-col gap-2">
          {[
            { id: "profile", label: "Perfil e Conta", icon: User },
            { id: "notifications", label: "Alertas & Notificações", icon: Bell },
            { id: "security", label: "Segurança & 2FA", icon: Shield },
            { id: "integrations", label: "Integrações & Sensores", icon: Database },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as typeof activeTab)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all text-left",
                  isActive
                    ? "bg-superficie-elevada border border-madeira-clara text-brasa shadow-sm"
                    : "text-texto-secundario hover:bg-superficie-elevada hover:text-texto"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="col-span-1 lg:col-span-3 bg-superficie rounded-2xl border border-madeira/50 p-6 lg:p-8 shadow-xl">
          {savedMessage && (
            <div className="mb-6 p-4 rounded-xl bg-verde-ambiental/10 border border-verde-ambiental/30 text-verde-ambiental text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Configurações salvas e sincronizadas com sucesso!
            </div>
          )}

          {activeTab === "profile" && (
            <form onSubmit={handleSave} className="flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-texto">Informações Pessoais</h2>
                <p className="text-xs text-texto-secundario mt-0.5">Dados de identificação e contato corporativo.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">Nome Completo</label>
                  <input type="text" defaultValue="Gabri" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">E-mail Corporativo</label>
                  <input type="email" defaultValue="gabri@carvotrack.com" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">Unidade Industrial</label>
                  <input type="text" defaultValue="Unidade Matriz — Curvelo/MG" disabled className="bg-fundo/50 border border-madeira/30 rounded-xl px-4 py-2.5 text-sm text-texto-secundario cursor-not-allowed" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">Nível de Permissão</label>
                  <input type="text" defaultValue="Super Administrador (Acesso Total)" disabled className="bg-fundo/50 border border-madeira/30 rounded-xl px-4 py-2.5 text-sm text-texto-secundario cursor-not-allowed" />
                </div>
              </div>

              <div className="pt-4 border-t border-madeira/30 flex justify-end">
                <button type="submit" className="inline-flex items-center gap-2 px-6 py-2.5 bg-brasa text-fundo font-bold text-sm rounded-xl hover:bg-brasa/90 transition-all shadow-md">
                  <Save className="w-4 h-4" />
                  Salvar Alterações
                </button>
              </div>
            </form>
          )}

          {activeTab === "notifications" && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-texto">Regras de Alerta & Telemetria</h2>
                <p className="text-xs text-texto-secundario mt-0.5">Defina quando o sistema deve disparar avisos sonoros e notificações por e-mail/SMS.</p>
              </div>

              <div className="divide-y divide-madeira/30">
                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-texto">Alerta de Sobreaquecimento (&gt; 460°C)</h3>
                    <p className="text-xs text-texto-secundario">Disparo instantâneo se algum forno ultrapassar a faixa ideal de pirólise.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifyTempAlert(!notifyTempAlert)}
                    className={cn(
                      "w-12 h-6 rounded-full p-1 transition-colors relative",
                      notifyTempAlert ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
                    )}
                  >
                    <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", notifyTempAlert ? "translate-x-6" : "translate-x-0")} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-texto">Aviso de Fim de Resfriamento (&lt; 60°C)</h3>
                    <p className="text-xs text-texto-secundario">Notifica a equipe de pátio que o forno está liberado para abertura e descarga.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifyCoolingDone(!notifyCoolingDone)}
                    className={cn(
                      "w-12 h-6 rounded-full p-1 transition-colors relative",
                      notifyCoolingDone ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
                    )}
                  >
                    <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", notifyCoolingDone ? "translate-x-6" : "translate-x-0")} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-texto">Conclusão de Lote de Balança</h3>
                    <p className="text-xs text-texto-secundario">Emite romaneio e envia resumo de rendimento gravimétrico para a gerência.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifyBatchCompleted(!notifyBatchCompleted)}
                    className={cn(
                      "w-12 h-6 rounded-full p-1 transition-colors relative",
                      notifyBatchCompleted ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
                    )}
                  >
                    <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", notifyBatchCompleted ? "translate-x-6" : "translate-x-0")} />
                  </button>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-texto">Resumo Executivo Diário por E-mail</h3>
                    <p className="text-xs text-texto-secundario">Envia relatório matinal consolidado às 06:00 com a produção das últimas 24 horas.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotifyDailyReport(!notifyDailyReport)}
                    className={cn(
                      "w-12 h-6 rounded-full p-1 transition-colors relative",
                      notifyDailyReport ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
                    )}
                  >
                    <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", notifyDailyReport ? "translate-x-6" : "translate-x-0")} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-texto">Segurança & Autenticação</h2>
                <p className="text-xs text-texto-secundario mt-0.5">Proteja os registros de produção e dados operacionais da empresa.</p>
              </div>

              <div className="p-5 rounded-xl bg-superficie-elevada/60 border border-madeira/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-verde-ambiental/10 border border-verde-ambiental/30 text-verde-ambiental">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-texto">Autenticação em Duas Etapas (2FA)</h3>
                    <p className="text-xs text-texto-secundario">Protege o acesso com aplicativo autenticador (Google Authenticator / Authy).</p>
                  </div>
                </div>
                <button
                  onClick={() => setTwoFactor(!twoFactor)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                    twoFactor ? "bg-verde-ambiental/20 text-verde-ambiental border border-verde-ambiental/40" : "bg-brasa text-fundo"
                  )}
                >
                  {twoFactor ? "2FA Ativado" : "Ativar 2FA"}
                </button>
              </div>

              <div className="p-5 rounded-xl bg-superficie-elevada/60 border border-madeira/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-ambar/10 border border-ambar/30 text-ambar">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-texto">Trocar Senha de Acesso</h3>
                    <p className="text-xs text-texto-secundario">Última alteração realizada há 45 dias.</p>
                  </div>
                </div>
                <button className="px-4 py-2 rounded-xl bg-superficie hover:bg-superficie-elevada border border-madeira/50 text-xs font-bold text-texto transition-all">
                  Alterar Senha
                </button>
              </div>
            </div>
          )}

          {activeTab === "integrations" && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-texto">Concentrador IoT & Sensores de Pátio</h2>
                <p className="text-xs text-texto-secundario mt-0.5">Status de conexão dos transmissores wireless e balanças eletrônicas.</p>
              </div>

              <div className="space-y-3.5">
                <div className="p-4 rounded-xl bg-superficie-elevada/40 border border-madeira/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Radio className="w-5 h-5 text-verde-ambiental animate-pulse" />
                    <div>
                      <h4 className="text-xs font-bold text-texto">Gateway LoRaWAN — Bateria Norte</h4>
                      <p className="text-[11px] text-texto-secundario">IP 192.168.1.104 • 8 termopares pareados • Latência: 45ms</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-verde-ambiental bg-verde-ambiental/10 px-2.5 py-1 rounded-full border border-verde-ambiental/30">
                    Online
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-superficie-elevada/40 border border-madeira/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Radio className="w-5 h-5 text-verde-ambiental animate-pulse" />
                    <div>
                      <h4 className="text-xs font-bold text-texto">Balança Rodoviária Toledo 80t</h4>
                      <p className="text-[11px] text-texto-secundario">Porta Serial RS-485 • Calibração INMETRO válida até 12/2026</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-verde-ambiental bg-verde-ambiental/10 px-2.5 py-1 rounded-full border border-verde-ambiental/30">
                    Conectada
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
