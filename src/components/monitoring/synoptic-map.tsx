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
            {northBattery.map((furnace) => (
              <SynopticFurnaceCard
                key={furnace.id}
                furnace={furnace}
                theme={getStatusColor(furnace.status, furnace.currentTemperature)}
                isSelected={selectedFurnaceId === furnace.id}
                onSelect={onSelectFurnace}
              />
            ))}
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
              {southBattery.map((furnace) => (
                <SynopticFurnaceCard
                  key={furnace.id}
                  furnace={furnace}
                  theme={getStatusColor(furnace.status, furnace.currentTemperature)}
                  isSelected={selectedFurnaceId === furnace.id}
                  onSelect={onSelectFurnace}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SynopticFurnaceCard({
  furnace,
  theme,
  isSelected,
  onSelect,
}: {
  furnace: Furnace;
  theme: { fill: string; stroke: string; bg: string; border: string; glow: string; text: string };
  isSelected: boolean;
  onSelect: (furnace: Furnace) => void;
}) {
  const isBurning = ["carbonization", "drying", "producing", "alert"].includes(furnace.status);
  const hasWoodInside = isBurning || ["loading", "cooling", "finished"].includes(furnace.status);

  return (
    <div
      onClick={() => onSelect(furnace)}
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

      {/* Silhueta Gráfica da Cúpula do Forno com Foguinho no Topo e Madeiras Internas */}
      <div className="flex items-center justify-center pt-5 pb-1">
        <div className="relative w-24 h-16 flex items-end justify-center">
          {isBurning && (
            <div className="firepit" aria-hidden="true">
              <div className="fire">
                <div className="flame" />
                <div className="flame" />
                <div className="flame" />
                <div className="flame" />
                {Array.from({ length: 12 }).map((_, idx) => (
                  <div key={idx} className="spark" />
                ))}
              </div>
            </div>
          )}

          <svg viewBox="0 0 110 70" className="w-24 h-16 overflow-visible">
            {/* Chaminé central no topo */}
            <rect x="49" y="4" width="12" height="18" rx="2" className={cn(theme.fill, "opacity-90")} />

            {/* Cúpula externa do forno */}
            <path
              d="M 10 64 C 10 20, 100 20, 100 64 Z"
              className={cn(theme.fill, "opacity-75")}
            />

            {/* Câmara interna (corte frontal) com madeiras empilhadas */}
            <path
              d="M 24 64 C 24 36, 86 36, 86 64 Z"
              className="fill-[#140e0a]/90 stroke-black/40"
              strokeWidth="1"
            />

            {hasWoodInside && (
              <g>
                {/* Brilho de brasa na base quando em combustão */}
                {isBurning && (
                  <ellipse
                    cx="55"
                    cy="61"
                    rx="24"
                    ry="4"
                    className="fill-orange-500/45 animate-pulse"
                  />
                )}
                {/* Pilha de toras de madeira dentro do forno */}
                {/* Fileira inferior */}
                <rect x="33" y="55" width="14" height="5.5" rx="2.5" className="fill-[#7c4d2b] stroke-[#4a2b14]" strokeWidth="0.8" />
                <rect x="48" y="55" width="14" height="5.5" rx="2.5" className="fill-[#8b5a34] stroke-[#4a2b14]" strokeWidth="0.8" />
                <rect x="63" y="55" width="14" height="5.5" rx="2.5" className="fill-[#6e4222] stroke-[#4a2b14]" strokeWidth="0.8" />
                {/* Fileira do meio */}
                <rect x="40" y="49.5" width="14" height="5.5" rx="2.5" className="fill-[#9a673f] stroke-[#4a2b14]" strokeWidth="0.8" />
                <rect x="55" y="49.5" width="14" height="5.5" rx="2.5" className="fill-[#7c4d2b] stroke-[#4a2b14]" strokeWidth="0.8" />
                {/* Tora do topo */}
                <rect x="48" y="44" width="14" height="5.5" rx="2.5" className="fill-[#a87449] stroke-[#4a2b14]" strokeWidth="0.8" />
              </g>
            )}
          </svg>
        </div>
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
}
