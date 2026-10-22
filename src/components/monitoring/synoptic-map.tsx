"use client";

import { motion } from "framer-motion";
import { Flame, Wind, Activity, Thermometer, ShieldAlert, CheckCircle2, ChevronRight, X } from "lucide-react";
import type { Furnace } from "@/types/furnace";
import { cn } from "@/lib/utils";

interface SynopticMapProps {
  furnaces: Furnace[];
  selectedFurnaceId: string | null;
  onSelectFurnace: (furnace: Furnace) => void;
}

export function SynopticMap({ furnaces, selectedFurnaceId, onSelectFurnace }: SynopticMapProps) {
  // Organiza em Bateria Norte e Bateria Sul
  const northBattery = furnaces.slice(0, Math.ceil(furnaces.length / 2));
  const southBattery = furnaces.slice(Math.ceil(furnaces.length / 2));

  const getStatusColor = (status: Furnace["status"], temp: number | null) => {
    if (temp && temp >= 550) {
      return {
        fill: "fill-red-600",
        stroke: "stroke-red-400",
        bg: "bg-red-500/20",
        border: "border-red-500",
        glow: "shadow-[0_0_20px_rgba(239,68,68,0.5)]",
        text: "text-red-400",
      };
    }
    switch (status) {
      case "carbonization":
      case "producing":
        return {
          fill: "fill-brasa",
          stroke: "stroke-brasa",
          bg: "bg-brasa/15",
          border: "border-brasa",
          glow: "shadow-[0_0_15px_rgba(200,107,50,0.4)]",
          text: "text-brasa",
        };
      case "drying":
        return {
          fill: "fill-amber-500",
          stroke: "stroke-amber-400",
          bg: "bg-amber-500/15",
          border: "border-amber-500",
          glow: "shadow-[0_0_12px_rgba(245,158,11,0.3)]",
          text: "text-amber-400",
        };
      case "cooling":
        return {
          fill: "fill-sky-400",
          stroke: "stroke-sky-400",
          bg: "bg-sky-500/15",
          border: "border-sky-400",
          glow: "shadow-[0_0_12px_rgba(56,189,248,0.3)]",
          text: "text-sky-400",
        };
      case "finished":
        return {
          fill: "fill-verde-ambiental",
          stroke: "stroke-verde-ambiental",
          bg: "bg-verde-ambiental/15",
          border: "border-verde-ambiental",
          glow: "shadow-[0_0_12px_rgba(46,125,50,0.3)]",
          text: "text-verde-ambiental",
        };
      case "maintenance":
        return {
          fill: "fill-amber-600",
          stroke: "stroke-amber-600",
          bg: "bg-amber-600/15",
          border: "border-amber-600",
          glow: "",
          text: "text-amber-500",
        };
      default:
        return {
          fill: "fill-zinc-700",
          stroke: "stroke-zinc-600",
          bg: "bg-zinc-800/40",
          border: "border-zinc-700",
          glow: "",
          text: "text-zinc-400",
        };
    }
  };

  return (
    <div className="bg-superficie rounded-3xl border border-madeira/70 p-6 lg:p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden">
      {/* Cabeçalho do Mapa Sinóptico */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-madeira/40 pb-4">
        <div>
          <h2 className="text-base font-bold text-texto flex items-center gap-2">
            <Activity className="w-5 h-5 text-brasa" />
            Mapa Sinóptico Industrial da Usina (SCADA)
          </h2>
          <p className="text-xs text-texto-secundario mt-0.5">
            Disposição topológica dos fornos de superfície, tubulação coletora de gases e câmara de combustão central.
          </p>
        </div>

        {/* Legenda de Estados */}
        <div className="flex items-center gap-3 flex-wrap text-[11px] font-semibold text-texto-secundario">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brasa shadow-sm shadow-brasa/50" /> Pirólise Ativa
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Secagem
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Resfriamento
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-verde-ambiental" /> Concluído
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" /> Livre
          </span>
        </div>
      </div>

      {/* Diagrama Sinóptico */}
      <div className="flex flex-col gap-8 py-4">
        {/* Bateria Norte */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-texto-secundario block mb-3">
            Bateria Norte (Fornos 01 a 0{northBattery.length})
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {northBattery.map((furnace) => {
              const theme = getStatusColor(furnace.status, furnace.currentTemperature);
              const isSelected = selectedFurnaceId === furnace.id;

              return (
                <div
                  key={furnace.id}
                  onClick={() => onSelectFurnace(furnace)}
                  className={cn(
                    "p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 relative",
                    theme.bg,
                    theme.border,
                    isSelected ? "ring-2 ring-brasa ring-offset-2 ring-offset-superficie scale-102" : "hover:scale-101",
                    theme.glow
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-texto">{furnace.code}</span>
                    <span
                      className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                        theme.text,
                        "bg-black/30"
                      )}
                    >
                      {furnace.status}
                    </span>
                  </div>

                  {/* Silhueta Gráfica da Cúpula do Forno */}
                  <div className="flex items-center justify-center py-2">
                    <svg viewBox="0 0 100 65" className="w-20 h-14">
                      {/* Cúpula de alvenaria */}
                      <path
                        d="M 10 55 C 10 20, 90 20, 90 55 Z"
                        className={cn(theme.fill, "opacity-75")}
                      />
                      {/* Chaminé central */}
                      <rect x="44" y="5" width="12" height="20" rx="2" className={cn(theme.fill, "opacity-90")} />
                      {/* Fumaça/gás se produzindo */}
                      {["carbonization", "drying", "producing"].includes(furnace.status) && (
                        <circle cx="50" cy="4" r="3" className="fill-amber-400 animate-ping opacity-60" />
                      )}
                    </svg>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <span className="text-texto-secundario flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5" />
                      {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "Amb."}
                    </span>
                    <span className="font-bold text-texto">{furnace.progressPercentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tubulação Coletora Central de Gases & Queimador Ecológico */}
        <div className="relative py-2 flex items-center justify-center">
          <div className="absolute inset-x-0 h-2 bg-gradient-to-r from-madeira/40 via-brasa/40 to-madeira/40 rounded-full border border-madeira/60" />
          <div className="relative z-10 flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-superficie-elevada border border-madeira/80 shadow-lg text-xs font-bold text-texto">
            <Wind className="w-4 h-4 text-sky-400 animate-pulse" />
            <span>Coletor Central de Gases de Pirólise & Combustor Ecológico (Zero Fumaça)</span>
            <span className="text-[10px] bg-verde-ambiental/20 text-verde-ambiental px-2 py-0.5 rounded-full">
              Ativo
            </span>
          </div>
        </div>

        {/* Bateria Sul */}
        {southBattery.length > 0 && (
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-texto-secundario block mb-3">
              Bateria Sul (Fornos {String(northBattery.length + 1).padStart(2, "0")} em diante)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {southBattery.map((furnace) => {
                const theme = getStatusColor(furnace.status, furnace.currentTemperature);
                const isSelected = selectedFurnaceId === furnace.id;

                return (
                  <div
                    key={furnace.id}
                    onClick={() => onSelectFurnace(furnace)}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 relative",
                      theme.bg,
                      theme.border,
                      isSelected ? "ring-2 ring-brasa ring-offset-2 ring-offset-superficie scale-102" : "hover:scale-101",
                      theme.glow
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-texto">{furnace.code}</span>
                      <span
                        className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                          theme.text,
                          "bg-black/30"
                        )}
                      >
                        {furnace.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-center py-2">
                      <svg viewBox="0 0 100 65" className="w-20 h-14">
                        <path
                          d="M 10 55 C 10 20, 90 20, 90 55 Z"
                          className={cn(theme.fill, "opacity-75")}
                        />
                        <rect x="44" y="5" width="12" height="20" rx="2" className={cn(theme.fill, "opacity-90")} />
                        {["carbonization", "drying", "producing"].includes(furnace.status) && (
                          <circle cx="50" cy="4" r="3" className="fill-amber-400 animate-ping opacity-60" />
                        )}
                      </svg>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                      <span className="text-texto-secundario flex items-center gap-1">
                        <Thermometer className="w-3.5 h-3.5" />
                        {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "Amb."}
                      </span>
                      <span className="font-bold text-texto">{furnace.progressPercentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
