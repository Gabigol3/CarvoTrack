"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save } from "lucide-react";
import { cn } from "@/lib/utils";

export function AlertasTab() {
  const [alerts, setAlerts] = useState({
    fornoParado: true,
    tempoExcedido: true,
    carbonizacaoFim: true,
    manutencao: true,
    falhaSistema: true,
    novoLote: false
  });

  const toggleAlert = (key: keyof typeof alerts) => {
    setAlerts((prev) => ({ ...prev, [key]: !prev[key] }));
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
          "w-12 h-6 rounded-full p-1 transition-colors relative flex-shrink-0",
          alerts[key] ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
        )}
      >
        <div className={cn("w-4 h-4 rounded-full bg-white transition-transform", alerts[key] ? "translate-x-6" : "translate-x-0")} />
      </button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Central de Alertas</h2>
        <p className="text-sm text-texto-secundario mt-1">Configure quais notificaÃ§Ãµes o sistema deve emitir ativamente.</p>
      </div>

      <div className="bg-superficie-elevada border border-madeira/30 rounded-xl p-6">
        <div className="divide-y divide-madeira/30">
          {renderToggle("fornoParado", "Alerta de Forno Parado", "Notifica se a temperatura cair bruscamente durante a carbonizaÃ§Ã£o.")}
          {renderToggle("tempoExcedido", "Tempo Excedido", "Avisa quando um forno ultrapassa o tempo estimado mÃ¡ximo de operaÃ§Ã£o.")}
          {renderToggle("carbonizacaoFim", "CarbonizaÃ§Ã£o Finalizada", "Dispara quando um forno atinge a temperatura de corte para resfriamento.")}
          {renderToggle("manutencao", "ManutenÃ§Ã£o Preventiva", "Alerta sobre a necessidade de reparos baseado na quantidade de ciclos.")}
          {renderToggle("falhaSistema", "Falha CrÃ­tica de Sensores", "Avisa instantaneamente sobre perda de comunicaÃ§Ã£o IoT.")}
          {renderToggle("novoLote", "Novo Lote Registrado", "Envia notificaÃ§Ã£o sempre que um novo lote de entrada Ã© cadastrado.")}
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex items-center gap-2 bg-brasa text-fundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Save className="w-4 h-4" />
          Salvar PreferÃªncias
        </button>
      </div>
    </motion.div>
  );
}


