"use client";

import { useData } from "@/contexts/data-context";
import { Gauge, Thermometer, Layers, Clock, TrendingUp, ShieldCheck } from "lucide-react";

export function OperationalRibbon() {
  const { furnaces, metrics } = useData();

  // Calcular carga total em processo
  const totalCapacityKg = furnaces.reduce((acc, f) => acc + f.capacityKg, 0);
  const activeFurnacesList = furnaces.filter(f => ["carbonization", "drying", "cooling", "loading"].includes(f.status));
  const activeCapacityKg = activeFurnacesList.reduce((acc, f) => acc + f.capacityKg, 0);
  const capacityUsagePct = totalCapacityKg > 0 ? Math.round((activeCapacityKg / totalCapacityKg) * 100) : 0;

  // Temperatura média dos fornos em pirólise/carbonização
  const pyrolyzing = furnaces.filter(f => f.status === "carbonization" && f.currentTemperature !== null);
  const avgTemp = pyrolyzing.length > 0
    ? Math.round(pyrolyzing.reduce((acc, f) => acc + (f.currentTemperature ?? 0), 0) / pyrolyzing.length)
    : 410;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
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

      {/* KPI 2: Temperatura Média de Pirólise */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-superficie/70 border border-madeira/40 backdrop-blur-md shadow-sm hover:border-madeira-clara/40 transition-colors">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 text-ambar">
          <Thermometer className="w-5 h-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-texto-secundario truncate">
            Temp. Média Pirólise
          </span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base lg:text-lg font-bold text-texto">
              {avgTemp}°C
            </span>
            <span className="text-[11px] font-medium text-verde-ambiental flex items-center gap-0.5">
              <ShieldCheck className="w-3 h-3" /> Ideal
            </span>
          </div>
        </div>
      </div>

      {/* KPI 3: Rendimento Gravimétrico */}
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

      {/* KPI 4: Ciclo Médio */}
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
