"use client";

import { useData } from "@/contexts/data-context";
import { Layers, Clock, TrendingUp } from "lucide-react";

export function OperationalRibbon() {
  const { furnaces, metrics } = useData();

  // Calcular carga total em processo
  const totalCapacityKg = furnaces.reduce((acc, f) => acc + f.capacityKg, 0);
  const activeFurnacesList = furnaces.filter(f => ["carbonization", "drying", "cooling", "loading"].includes(f.status));
  const activeCapacityKg = activeFurnacesList.reduce((acc, f) => acc + f.capacityKg, 0);
  const capacityUsagePct = totalCapacityKg > 0 ? Math.round((activeCapacityKg / totalCapacityKg) * 100) : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
      {/* KPI 1: Carga em Processo */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-brasa">
          <Layers className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Carga em Operação
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base lg:text-lg font-bold text-texto">
              {(activeCapacityKg / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} t
            </span>
            <span className="text-[11px] font-medium text-amber-500">
              {capacityUsagePct}% do pátio
            </span>
          </div>
        </div>
      </div>

      {/* KPI 2: Rendimento Gravimétrico */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-verde-ambiental">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Rendimento Médio
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base lg:text-lg font-bold text-texto">
              {metrics.avgYieldPercentage.toFixed(1)}%
            </span>
            <span className="text-[11px] font-medium text-verde-ambiental">
              +1.2% vs meta
            </span>
          </div>
        </div>
      </div>

      {/* KPI 3: Ciclo Médio */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-sky-400">
          <Clock className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Ciclo Médio Fornada
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base lg:text-lg font-bold text-texto">
              5.2 dias
            </span>
            <span className="text-[11px] font-medium text-texto-secundario">
              nominal
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
