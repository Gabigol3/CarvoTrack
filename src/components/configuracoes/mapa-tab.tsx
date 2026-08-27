"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save, Map } from "lucide-react";
import { cn } from "@/lib/utils";

export function MapaTab() {
  const [showNames, setShowNames] = useState(true);
  const [showRadius, setShowRadius] = useState(true);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">ConfiguraÃ§Ãµes do Mapa</h2>
        <p className="text-sm text-texto-secundario mt-1">Personalize a visualizaÃ§Ã£o geogrÃ¡fica da bateria de fornos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">VisualizaÃ§Ã£o PadrÃ£o</h3>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Estilo do Mapa</label>
            <select className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa">
              <option>SatÃ©lite (PadrÃ£o)</option>
              <option>Terreno / TopogrÃ¡fico</option>
              <option>Mapa de Ruas Claro</option>
              <option>Mapa de Ruas Escuro</option>
            </select>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Zoom Inicial</label>
            <input type="range" min="10" max="20" defaultValue="16" className="w-full accent-brasa" />
            <div className="flex justify-between text-[10px] text-texto-secundario font-medium">
              <span>Afastado</span>
              <span>16</span>
              <span>PrÃ³ximo</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Elementos da Interface</h3>
          
          <div className="py-2 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-texto">Mostrar Nomes dos Fornos</h4>
              <p className="text-[11px] text-texto-secundario">Exibe os cÃ³digos (ex: F-001) sempre visÃ­veis.</p>
            </div>
            <button onClick={() => setShowNames(!showNames)} className={cn("w-10 h-5 rounded-full p-1 transition-colors relative flex-shrink-0", showNames ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50")}>
              <div className={cn("w-3 h-3 rounded-full bg-white transition-transform", showNames ? "translate-x-5" : "translate-x-0")} />
            </button>
          </div>

          <div className="py-2 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-texto">Mostrar Raio de OperaÃ§Ã£o</h4>
              <p className="text-[11px] text-texto-secundario">Exibe zonas de calor e seguranÃ§a ao redor da bateria.</p>
            </div>
            <button onClick={() => setShowRadius(!showRadius)} className={cn("w-10 h-5 rounded-full p-1 transition-colors relative flex-shrink-0", showRadius ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50")}>
              <div className={cn("w-3 h-3 rounded-full bg-white transition-transform", showRadius ? "translate-x-5" : "translate-x-0")} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 bg-superficie border border-madeira/30 rounded-xl flex items-center justify-center min-h-[150px] relative overflow-hidden">
        <Map className="w-16 h-16 text-madeira-clara/20 absolute" />
        <p className="text-sm font-medium text-texto-secundario z-10 text-center bg-superficie/80 px-4 py-2 rounded-lg backdrop-blur-sm">
          A prÃ©-visualizaÃ§Ã£o do mapa serÃ¡ renderizada com o provedor selecionado.
        </p>
      </div>

      <div className="pt-4 flex justify-end">
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex items-center gap-2 bg-brasa text-fundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Save className="w-4 h-4" />
          Salvar Mapa
        </button>
      </div>
    </motion.div>
  );
}


