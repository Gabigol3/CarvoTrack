"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save, BellRing } from "lucide-react";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "carvotrack_alert_preferences_v1";

const DEFAULT_ALERTS = {
  fornoParado: true,
  tempoExcedido: true,
  carbonizacaoFim: true,
  manutencao: true,
  falhaSistema: true,
  novoLote: false,
};

type AlertPreferences = typeof DEFAULT_ALERTS;

export function AlertasTab() {
  const [alerts, setAlerts] = useState<AlertPreferences>(() => {
    if (typeof window === "undefined") return DEFAULT_ALERTS;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_ALERTS;
    } catch {
      return DEFAULT_ALERTS;
    }
  });

  const toggleAlert = (key: keyof AlertPreferences) => {
    setAlerts((prev: AlertPreferences) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
      showToast("Preferências de alertas salvas com sucesso!", "success");
    } catch {
      showToast("Erro ao salvar preferências.", "error");
    }
  };

  const renderToggle = (key: keyof typeof alerts, label: string, description: string) => (
    <div className="py-4 flex items-center justify-between gap-4">
      <div>
        <h3 className="text-sm font-bold text-texto">{label}</h3>
        <p className="text-xs text-texto-secundario">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => toggleAlert(key)}
        className={cn(
          "w-12 h-6 rounded-full p-1 transition-colors relative flex-shrink-0 cursor-pointer",
          alerts[key] ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
        )}
      >
        <div
          className={cn(
            "w-4 h-4 rounded-full bg-white transition-transform",
            alerts[key] ? "translate-x-6" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-brasa/10 text-brasa border border-brasa/20">
          <BellRing className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-texto">Central de Alertas e Notificações</h2>
          <p className="text-sm text-texto-secundario mt-0.5">
            Configure quais avisos de segurança e telemetria devem ser emitidos pelo sistema.
          </p>
        </div>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl p-6 shadow-sm">
        <div className="divide-y divide-madeira/30">
          {renderToggle(
            "fornoParado",
            "Alerta de Forno Parado / Queda Térmica",
            "Notifica se a temperatura interna cair bruscamente durante o ciclo de carbonização."
          )}
          {renderToggle(
            "tempoExcedido",
            "Tempo de Pirólise Excedido",
            "Avisa quando um forno ultrapassa o tempo estimado máximo planejado para a fornada."
          )}
          {renderToggle(
            "carbonizacaoFim",
            "Carbonização Finalizada (Ponto de Corte)",
            "Dispara notificação quando o forno atinge o ponto ideal de corte para início do resfriamento."
          )}
          {renderToggle(
            "manutencao",
            "Manutenção Preventiva de Bateria",
            "Alerta sobre necessidade de vistorias estruturais baseado na contagem de ciclos."
          )}
          {renderToggle(
            "falhaSistema",
            "Falha Crítica de Sensores IoT",
            "Avisa instantaneamente sobre perda de comunicação ou leituras fora de escala dos termopares."
          )}
          {renderToggle(
            "novoLote",
            "Novo Lote de Madeira Registrado",
            "Envia notificação a cada pesagem e cadastro de novo lote de entrada no pátio."
          )}
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 bg-brasa text-carvao-profundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98"
        >
          <Save className="w-4 h-4" />
          Salvar Preferências
        </button>
      </div>
    </motion.div>
  );
}


