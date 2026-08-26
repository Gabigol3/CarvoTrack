"use client";

import { useData } from "@/contexts/data-context";
import Link from "next/link";
import { Flame, ChevronRight } from "lucide-react";
import { ProgressBar } from "@/components/shared/progress-bar";
import { cn } from "@/lib/utils";
import { FURNACE_STATUS_COLORS } from "@/types/furnace";

export function RealtimeActivity() {
  const { furnaces } = useData();

  // Apenas fornos em operação ativa
  const activeFurnaces = furnaces
    .filter((f) => ["carbonization", "drying", "cooling", "loading"].includes(f.status))
    .slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "carbonization": return "text-brasa";
      case "cooling": return "text-blue-400";
      case "drying": return "text-ambar";
      default: return "text-texto-secundario";
    }
  };

  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 col-span-1 lg:col-span-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
          Produção em Tempo Real
        </h3>
        <Link href="/monitoramento" className="text-xs font-medium text-texto-secundario hover:text-texto transition-colors">
          Ver todas
        </Link>
      </div>

      {activeFurnaces.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-texto-secundario gap-2">
          <Flame className="w-8 h-8 opacity-30" />
          <p className="text-sm">Nenhum forno em operação ativa</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-madeira/30">
          {activeFurnaces.map((furnace) => {
            const statusColor = getStatusColor(furnace.status);
            return (
              <div
                key={furnace.id}
                className="flex items-center justify-between gap-4 py-3 hover:bg-superficie-elevada/40 rounded-lg -mx-2 px-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-[110px]">
                  <Flame className={cn("w-4 h-4", statusColor)} />
                  <span className="text-sm font-semibold text-texto">{furnace.name}</span>
                </div>
                <span className="text-xs text-texto-secundario w-24 hidden sm:inline-block">
                  {furnace.currentStage ?? furnace.status}
                </span>
                <span className="text-xs font-semibold text-texto w-14 text-right">
                  {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—"}
                </span>
                <div className="flex-1 max-w-[180px] flex items-center gap-3">
                  <ProgressBar value={furnace.progressPercentage} className="w-full" />
                  <span className="text-xs font-medium text-texto-secundario w-8 text-right">
                    {furnace.progressPercentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-madeira/30 text-center">
        <Link href="/monitoramento" className="inline-flex items-center gap-1 text-xs font-semibold text-texto-secundario hover:text-brasa transition-colors">
          Ver todas as atividades <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
