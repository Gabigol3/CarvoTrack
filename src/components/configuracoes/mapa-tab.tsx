"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Save, Map, MapPin } from "lucide-react";
import { showToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "carvotrack_map_settings_v1";

export function MapaTab() {
  const [mapStyle, setMapStyle] = useState(() => {
    if (typeof window === "undefined") return "Satélite (Padrão Industrial)";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.mapStyle) return parsed.mapStyle;
      }
      return "Satélite (Padrão Industrial)";
    } catch {
      return "Satélite (Padrão Industrial)";
    }
  });

  const [zoomLevel, setZoomLevel] = useState(() => {
    if (typeof window === "undefined") return 16;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.zoomLevel) return parsed.zoomLevel;
      }
      return 16;
    } catch {
      return 16;
    }
  });

  const [showNames, setShowNames] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.showNames !== undefined) return parsed.showNames;
      }
      return true;
    } catch {
      return true;
    }
  });

  const [showRadius, setShowRadius] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.showRadius !== undefined) return parsed.showRadius;
      }
      return true;
    } catch {
      return true;
    }
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ mapStyle, zoomLevel, showNames, showRadius })
      );
      showToast("Configurações do mapa salvas com sucesso!", "success");
    } catch {
      showToast("Erro ao salvar configurações do mapa.", "error");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-brasa/10 text-brasa border border-brasa/20">
          <Map className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-texto">Configurações do Mapa & Geolocalização</h2>
          <p className="text-sm text-texto-secundario mt-0.5">
            Personalize a visualização geográfica da bateria de fornos e pátio industrial.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Visualização Padrão</h3>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Estilo de Camada do Mapa</label>
              <select
                value={mapStyle}
                onChange={(e) => setMapStyle(e.target.value)}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              >
                <option>Satélite (Padrão Industrial)</option>
                <option>Terreno / Topográfico</option>
                <option>Mapa Escuro de Alto Contraste</option>
                <option>Mapa de Ruas Claro</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-texto-secundario">Zoom Inicial de Enquadramento</label>
                <span className="text-xs font-bold text-brasa">{zoomLevel}x</span>
              </div>
              <input
                type="range"
                min="10"
                max="20"
                value={zoomLevel}
                onChange={(e) => setZoomLevel(Number(e.target.value))}
                className="w-full accent-brasa cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-texto-secundario font-medium">
                <span>Panorâmico (10x)</span>
                <span>Bateria (16x)</span>
                <span>Detalhado (20x)</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Elementos da Interface</h3>
            
            <div className="py-2 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-texto">Mostrar Nomes dos Fornos</h4>
                <p className="text-[11px] text-texto-secundario">Exibe os códigos (ex: F-001) com rótulos sempre visíveis.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNames(!showNames)}
                className={cn(
                  "w-10 h-5 rounded-full p-1 transition-colors relative flex-shrink-0 cursor-pointer",
                  showNames ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
                )}
              >
                <div
                  className={cn(
                    "w-3 h-3 rounded-full bg-white transition-transform",
                    showNames ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>

            <div className="py-2 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-texto">Mostrar Raio de Operação e Calor</h4>
                <p className="text-[11px] text-texto-secundario">Exibe zonas de calor e anel de segurança ao redor da bateria.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowRadius(!showRadius)}
                className={cn(
                  "w-10 h-5 rounded-full p-1 transition-colors relative flex-shrink-0 cursor-pointer",
                  showRadius ? "bg-brasa" : "bg-superficie-elevada border border-madeira/50"
                )}
              >
                <div
                  className={cn(
                    "w-3 h-3 rounded-full bg-white transition-transform",
                    showRadius ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl flex flex-col items-center justify-center min-h-[120px] relative overflow-hidden text-center gap-1.5 shadow-inner">
          <MapPin className="w-6 h-6 text-brasa" />
          <p className="text-sm font-semibold text-texto">
            Estilo ativo: <span className="text-brasa">{mapStyle}</span> (Zoom: {zoomLevel}x)
          </p>
          <p className="text-xs text-texto-secundario">
            {showNames ? "Rótulos ativados" : "Rótulos ocultos"} • {showRadius ? "Zonas térmicas visíveis" : "Zonas térmicas ocultas"}
          </p>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-brasa text-carvao-profundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98"
          >
            <Save className="w-4 h-4" />
            Salvar Preferências do Mapa
          </button>
        </div>
      </form>
    </motion.div>
  );
}


