"use client";

import { memo, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Package,
  Wrench,
  Radio,
  Cpu,
  ChevronRight,
  ShieldCheck,
  AlertOctagon,
  AlertTriangle,
  Info,
} from "lucide-react";
import { useData } from "@/contexts/data-context";
import { useSystemSettings } from "@/lib/system-settings";
import {
  buildOperationalAlerts,
  type AlertCategory,
  type AlertSeverity,
} from "@/lib/dashboard-alerts";
import { getFurnaceMaintenanceStatusAction } from "@/actions/dashboard";
import type { FurnaceMaintenanceStatus } from "@/types/furnace";
import { cn } from "@/lib/utils";

const MAINTENANCE_REFRESH_MS = 60_000;
const COLLAPSED_VISIBLE_COUNT = 3;

const CATEGORY_ICONS: Record<AlertCategory, typeof Flame> = {
  thermal: Flame,
  stock: Package,
  maintenance: Wrench,
  telemetry: Radio,
  sensor: Cpu,
};

const SEVERITY_STYLES: Record<
  AlertSeverity,
  { icon: typeof Flame; iconColor: string; bg: string; border: string; label: string }
> = {
  critical: {
    icon: AlertOctagon,
    iconColor: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/40",
    label: "Crítico",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-ambar",
    bg: "bg-ambar/10",
    border: "border-ambar/40",
    label: "Atenção",
  },
  info: {
    icon: Info,
    iconColor: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
    label: "Informativo",
  },
};

export const OperationalAlerts = memo(function OperationalAlerts() {
  const { furnaces, lots, sensors, metrics } = useData();
  const { furnaceConfig } = useSystemSettings();
  const [maintenance, setMaintenance] = useState<FurnaceMaintenanceStatus[]>([]);
  const [expanded, setExpanded] = useState(false);

  // Situação de manutenção vem do PostgreSQL (eventos + ciclos). Atualiza periodicamente
  // e sempre que a quantidade de fornos muda.
  const furnaceCount = furnaces.length;
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getFurnaceMaintenanceStatusAction();
        if (!cancelled) setMaintenance(data);
      } catch (err) {
        console.error("Falha ao carregar situação de manutenção:", err);
      }
    };

    load();
    const timer = setInterval(load, MAINTENANCE_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [furnaceCount]);

  const alerts = useMemo(
    () => buildOperationalAlerts({ furnaces, lots, sensors, maintenance, furnaceConfig }),
    [furnaces, lots, sensors, maintenance, furnaceConfig]
  );

  const criticalCount = alerts.filter((a) => a.severity === "critical").length;
  const warningCount = alerts.filter((a) => a.severity === "warning").length;
  const hasMore = alerts.length > COLLAPSED_VISIBLE_COUNT;
  const visibleAlerts = expanded ? alerts : alerts.slice(0, COLLAPSED_VISIBLE_COUNT);

  const indicatorColor =
    criticalCount > 0 ? "bg-red-400" : warningCount > 0 ? "bg-ambar" : "bg-verde-ambiental";

  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="flex h-2 w-2 relative">
            <span
              className={cn(
                "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                indicatorColor
              )}
            />
            <span className={cn("relative inline-flex rounded-full h-2 w-2", indicatorColor)} />
          </span>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Painel de Avisos &amp; Telemetria em Tempo Real
          </h3>
          {criticalCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/40 text-[10px] font-bold text-red-400">
              {criticalCount} crítico{criticalCount > 1 ? "s" : ""}
            </span>
          )}
          {warningCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-ambar/15 border border-ambar/40 text-[10px] font-bold text-ambar">
              {warningCount} em atenção
            </span>
          )}
        </div>
        <Link
          href="/monitoramento"
          className="text-xs font-medium text-texto-secundario hover:text-brasa transition-colors inline-flex items-center gap-1"
        >
          <span>Painel Completo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <Link
          href="/monitoramento"
          className="flex items-center gap-3.5 p-4 rounded-xl bg-verde-ambiental/5 hover:bg-verde-ambiental/10 border border-verde-ambiental/30 transition-colors group"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-verde-ambiental/10 border border-verde-ambiental/30 text-verde-ambiental">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-texto group-hover:text-verde-ambiental transition-colors">
              Nenhuma anomalia detectada
            </span>
            <span className="text-xs text-texto-secundario mt-0.5">
              {metrics.activeFurnaces} de {metrics.totalFurnaces} fornos em operação •{" "}
              {metrics.activeSensors} de {metrics.totalSensors} sensores ativos.
            </span>
          </div>
        </Link>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {visibleAlerts.map((alert) => {
              const style = SEVERITY_STYLES[alert.severity];
              const Icon = CATEGORY_ICONS[alert.category];
              return (
                <Link
                  key={alert.id}
                  href={alert.href}
                  className={cn(
                    "flex flex-col justify-between p-3.5 rounded-xl bg-superficie-elevada/50 hover:bg-superficie-elevada border transition-all group shadow-sm",
                    style.border
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                        style.bg,
                        style.border,
                        style.iconColor
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-texto group-hover:text-brasa transition-colors">
                        {alert.title}
                      </span>
                      <p className="text-[11px] text-texto-secundario mt-1 line-clamp-3 leading-relaxed">
                        {alert.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-madeira/20 flex items-center justify-between text-[10px] text-texto-secundario">
                    <span className={cn("font-semibold", style.iconColor)}>{style.label}</span>
                    <span className="text-brasa font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5">
                      Ver detalhes &rarr;
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-3 self-center text-xs font-semibold text-texto-secundario hover:text-brasa transition-colors"
            >
              {expanded
                ? "Mostrar menos"
                : `Ver mais ${alerts.length - COLLAPSED_VISIBLE_COUNT} aviso(s)`}
            </button>
          )}
        </>
      )}
    </div>
  );
});
