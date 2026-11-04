"use client";

import { Radio, PlusCircle, Scale, Calendar, Maximize2, Minimize2, Tv } from "lucide-react";
import Link from "next/link";
import React, { useMemo } from "react";
import { useAuth } from "@/contexts/auth-context";
import { ACTIVE_FURNACE_STATUSES, useData } from "@/contexts/data-context";
import { DASHBOARD_PERIOD_OPTIONS, type DashboardPeriod } from "@/lib/dashboard-period";
import { cn } from "@/lib/utils";

export type { DashboardPeriod };

interface DashboardHeaderProps {
  period?: DashboardPeriod;
  onPeriodChange?: (p: DashboardPeriod) => void;
  isKioskMode?: boolean;
  onToggleKiosk?: () => void;
}

export const DashboardHeader = React.memo(function DashboardHeader({
  period = "mes",
  onPeriodChange,
  isKioskMode = false,
  onToggleKiosk,
}: DashboardHeaderProps) {
  const { user } = useAuth();
  const { furnaces } = useData();

  const todayFormatted = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Telemetria real: considera apenas fornos em operação (os demais não precisam de leitura).
  const telemetry = useMemo(() => {
    const operating = furnaces.filter((f) => ACTIVE_FURNACE_STATUSES.includes(f.status));
    const online = operating.filter((f) => f.sensorOnline).length;
    if (operating.length === 0) {
      return { label: "Telemetria em espera", tone: "idle" as const };
    }
    if (online === operating.length) {
      return { label: "Telemetria Online", tone: "online" as const };
    }
    return { label: `Telemetria parcial (${online}/${operating.length})`, tone: "partial" as const };
  }, [furnaces]);

  const telemetryStyles = {
    online: "bg-[#1B271A] border-verde-ambiental/30 text-verde-ambiental",
    partial: "bg-ambar/10 border-ambar/40 text-ambar",
    idle: "bg-superficie border-madeira/50 text-texto-secundario",
  } as const;

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-madeira/30">
      <div>
        <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-superficie border border-madeira/50 text-[11px] font-medium text-texto-secundario">
            <span className="w-1.5 h-1.5 rounded-full bg-brasa" />
            {user?.unitName ?? "Unidade industrial"}
          </div>

          <div
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium",
              telemetryStyles[telemetry.tone]
            )}
          >
            <Radio className={cn("w-3 h-3", telemetry.tone !== "idle" && "animate-pulse")} />
            <span>{telemetry.label}</span>
          </div>

          {isKioskMode && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[11px] font-bold text-amber-400 animate-pulse">
              <Tv className="w-3 h-3" />
              <span>Modo Sala de Controle (TV)</span>
            </div>
          )}
        </div>

        <h1 className="text-2xl lg:text-3xl font-bold text-texto tracking-tight flex items-center gap-2">
          Centro de Operações
        </h1>

        <p
          className="text-xs text-texto-secundario capitalize flex items-center gap-1.5 mt-0.5"
          suppressHydrationWarning
        >
          <Calendar className="w-3.5 h-3.5 text-madeira-clara" />
          <span suppressHydrationWarning>{todayFormatted}</span> • Turno Contínuo
        </p>
      </div>

      {/* Ações e Controles do Header */}
      <div className="flex items-center gap-2.5 flex-wrap">
        {/* Seletor de Período Global */}
        {onPeriodChange && (
          <div
            role="group"
            aria-label="Período dos indicadores"
            className="flex items-center p-1 bg-superficie border border-madeira/50 rounded-xl gap-1"
          >
            {DASHBOARD_PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPeriodChange(opt.id)}
                aria-pressed={period === opt.id}
                className={cn(
                  "px-2.5 py-1 text-xs rounded-lg font-medium transition-all",
                  period === opt.id
                    ? "bg-superficie-elevada text-brasa border border-brasa/40 font-bold shadow-sm"
                    : "text-texto-secundario hover:text-texto hover:bg-superficie-elevada/50"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {/* Botão de Modo TV / Kiosk */}
        {onToggleKiosk && (
          <button
            type="button"
            onClick={onToggleKiosk}
            title={isKioskMode ? "Sair do Modo Sala de Controle" : "Ativar Modo Sala de Controle (TV View)"}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border",
              isKioskMode
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-superficie hover:bg-superficie-elevada text-texto border-madeira/50 hover:border-madeira-clara"
            )}
          >
            {isKioskMode ? (
              <Minimize2 className="w-4 h-4 text-amber-400" />
            ) : (
              <Maximize2 className="w-4 h-4 text-texto-secundario" />
            )}
            <span className="hidden sm:inline">{isKioskMode ? "Sair da TV" : "Modo TV"}</span>
          </button>
        )}

        {/* Atalhos de ação ficam ocultos na TV da sala de controle (exibição passiva). */}
        {!isKioskMode && (
          <>
            <Link
              href="/rendimento"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-superficie hover:bg-superficie-elevada border border-madeira/50 text-xs font-semibold text-texto transition-all hover:border-madeira-clara shadow-sm"
            >
              <Scale className="w-4 h-4 text-ambar" />
              <span>Lançar Pesagem</span>
            </Link>

            <Link
              href="/lotes"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-brasa to-brasa/90 hover:from-brasa/90 hover:to-brasa text-fundo font-bold text-xs shadow-lg shadow-brasa/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4 text-fundo" />
              <span>Novo Lote</span>
            </Link>
          </>
        )}
      </div>
    </div>
  );
});
