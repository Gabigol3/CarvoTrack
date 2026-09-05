"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Database, FileSpreadsheet, Plug, Webhook, Power } from "lucide-react";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "carvotrack_integrations_v1";

interface IntegrationItem {
  id: string;
  name: string;
  desc: string;
  icon: typeof Database;
  connected: boolean;
}

const DEFAULT_INTEGRATIONS: IntegrationItem[] = [
  { id: "protheus", name: "ERP Protheus (TOTVS)", desc: "Sincronização de lotes e notas fiscais de fornecedores.", icon: Database, connected: false },
  { id: "powerbi", name: "Microsoft Power BI", desc: "Exportação de datamart para dashboards externos e BI.", icon: Activity, connected: true },
  { id: "lorawan", name: "Gateway LoRaWAN / IoT", desc: "Leitura automática de temperatura nos fornos em tempo real.", icon: Plug, connected: true },
  { id: "balanca", name: "Gateway de Balança Rodoviária", desc: "Integração serial com balanças rodoviárias via RS-232/485.", icon: Plug, connected: false },
  { id: "webhooks", name: "Webhooks Customizados (API)", desc: "Envio de payloads HTTP JSON no encerramento de lote.", icon: Webhook, connected: false },
  { id: "excel", name: "Exportador Excel / CSV", desc: "Geração de relatórios periódicos de rendimento gravimétrico.", icon: FileSpreadsheet, connected: true },
];

export function IntegracoesTab() {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(() => {
    if (typeof window === "undefined") return DEFAULT_INTEGRATIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return DEFAULT_INTEGRATIONS.map((item) => ({
          ...item,
          connected: parsed[item.id] ?? item.connected,
        }));
      }
      return DEFAULT_INTEGRATIONS;
    } catch {
      return DEFAULT_INTEGRATIONS;
    }
  });

  const toggleIntegration = (id: string, name: string) => {
    const next = integrations.map((item) =>
      item.id === id ? { ...item, connected: !item.connected } : item
    );
    setIntegrations(next);
    const stateMap = next.reduce((acc, curr) => ({ ...acc, [curr.id]: curr.connected }), {});
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateMap));
    } catch {
      // Ignorar
    }
    const current = next.find((item) => item.id === id);
    showToast(
      current?.connected
        ? `Integração "${name}" conectada e ativa!`
        : `Integração "${name}" desativada.`,
      current?.connected ? "success" : "info"
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Integrações e APIs Externas</h2>
        <p className="text-sm text-texto-secundario mt-1">
          Conecte o CarvoTrack a sistemas ERP, gateways de telemetria e ferramentas de inteligência analítica.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="bg-superficie-elevada border border-madeira/30 rounded-xl p-5 flex flex-col justify-between h-full hover:border-madeira/60 transition-colors shadow-sm"
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className={cn(
                    "p-2.5 rounded-lg",
                    item.connected
                      ? "bg-verde-ambiental/10 text-verde-ambiental border border-verde-ambiental/20"
                      : "bg-superficie border border-madeira/50 text-texto-secundario"
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-texto text-sm">{item.name}</h3>
                    <span
                      className={cn(
                        "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full",
                        item.connected
                          ? "bg-verde-ambiental/10 text-verde-ambiental"
                          : "bg-texto-secundario/10 text-texto-secundario"
                      )}
                    >
                      {item.connected ? "Conectado" : "Inativo"}
                    </span>
                  </div>
                  <p className="text-xs text-texto-secundario mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
              
              <div className="flex justify-end pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => toggleIntegration(item.id, item.name)}
                  className={cn(
                    "flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs",
                    item.connected
                      ? "bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-texto"
                      : "bg-brasa text-carvao-profundo hover:bg-brasa/90"
                  )}
                >
                  <Power className="w-3.5 h-3.5" />
                  {item.connected ? "Desconectar" : "Ativar Integração"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}


