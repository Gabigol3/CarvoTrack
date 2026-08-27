"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { Activity, Database, FileSpreadsheet, Plug, Webhook } from "lucide-react";
import { cn } from "@/lib/utils";

export function IntegracoesTab() {
  const integrations = [
    { name: "ERP Protheus", desc: "SincronizaÃ§Ã£o de lotes e notas fiscais de fornecedores.", icon: Database, connected: false },
    { name: "Microsoft Power BI", desc: "ExportaÃ§Ã£o de datamart para dashboards externos.", icon: Activity, connected: true },
    { name: "Sensores LoRaWAN", desc: "Leitura automÃ¡tica de temperatura nos fornos em tempo real.", icon: Plug, connected: true },
    { name: "Gateway de BalanÃ§a", desc: "IntegraÃ§Ã£o serial com balanÃ§as rodoviÃ¡rias via RS-232/485.", icon: Plug, connected: false },
    { name: "Webhooks (API)", desc: "Envio de payloads HTTP JSON no encerramento de lote.", icon: Webhook, connected: false },
    { name: "Exportador Excel/CSV", desc: "GeraÃ§Ã£o de relatÃ³rios periÃ³dicos de rendimento volumÃ©trico.", icon: FileSpreadsheet, connected: true },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">IntegraÃ§Ãµes e APIs</h2>
        <p className="text-sm text-texto-secundario mt-1">Conecte o CarvoTrack a sistemas externos e sensores de pÃ¡tio.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item, index) => (
          <div key={index} className="bg-superficie-elevada border border-madeira/30 rounded-xl p-5 flex flex-col justify-between h-full hover:border-madeira/60 transition-colors">
            <div className="flex items-start gap-3 mb-4">
              <div className={cn("p-2.5 rounded-lg", item.connected ? "bg-verde-ambiental/10 text-verde-ambiental" : "bg-superficie border border-madeira/50 text-texto-secundario")}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-texto text-sm">{item.name}</h3>
                  <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded-full", item.connected ? "bg-verde-ambiental/10 text-verde-ambiental" : "bg-texto-secundario/10 text-texto-secundario")}>
                    {item.connected ? "Conectado" : "Inativo"}
                  </span>
                </div>
                <p className="text-xs text-texto-secundario mt-1">{item.desc}</p>
              </div>
            </div>
            
            <div className="flex justify-end pt-3 border-t border-madeira/30">
              <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className={cn("text-xs font-bold px-4 py-2 rounded-lg transition-colors", item.connected ? "bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-texto" : "bg-brasa text-fundo hover:bg-brasa/90")}>
                {item.connected ? "Configurar" : "Ativar IntegraÃ§Ã£o"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}


