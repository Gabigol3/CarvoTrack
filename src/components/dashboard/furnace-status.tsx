"use client";

import { MetricCard } from "@/components/shared/metric-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { useData } from "@/contexts/data-context";
import Link from "next/link";

export function FurnaceStatus() {
  const { furnaces, metrics } = useData();

  const cooling = furnaces.filter((f) => f.status === "cooling").length;
  const maintenance = furnaces.filter((f) => f.status === "maintenance").length;
  const available = furnaces.filter((f) => f.status === "available").length;
  const alert = furnaces.filter((f) => f.status === "alert").length;

  const { activeFurnaces, totalFurnaces } = metrics;
  const percentage = totalFurnaces > 0 ? (activeFurnaces / totalFurnaces) * 100 : 0;

  return (
    <MetricCard
      title="Fornos em Operação"
      value={activeFurnaces.toString()}
      subtitle={`de ${totalFurnaces} fornos`}
      action={
        <Link href="/fornos" className="text-xs font-medium text-texto-secundario hover:text-texto transition-colors">
          Ver todos
        </Link>
      }
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mt-2">
        <div className="w-full sm:flex-1 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <StatusBadge status="active" label="Ativos" />
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="text-texto font-semibold">{activeFurnaces}</span>
              <span className="text-texto-secundario w-8 text-right">
                {totalFurnaces > 0 ? Math.round((activeFurnaces / totalFurnaces) * 100) : 0}%
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <StatusBadge status="cooling" label="Resfriamento" />
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="text-texto font-semibold">{cooling}</span>
              <span className="text-texto-secundario w-8 text-right">
                {totalFurnaces > 0 ? Math.round((cooling / totalFurnaces) * 100) : 0}%
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <StatusBadge status="stopped" label="Disponível/Manut." />
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="text-texto font-semibold">{available + maintenance}</span>
              <span className="text-texto-secundario w-8 text-right">
                {totalFurnaces > 0 ? Math.round(((available + maintenance) / totalFurnaces) * 100) : 0}%
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <StatusBadge status="alert" label="Alerta" />
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="text-texto font-semibold">{alert}</span>
              <span className="text-texto-secundario w-8 text-right">
                {totalFurnaces > 0 ? Math.round((alert / totalFurnaces) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        {/* Gauge */}
        <div className="relative w-32 h-20 flex-shrink-0 flex items-end justify-center overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 100 55">
            <path d="M 12 50 A 38 38 0 0 1 88 50" fill="none" stroke="#242019" strokeWidth="10" strokeLinecap="round" />
            <path
              d="M 12 50 A 38 38 0 0 1 88 50"
              fill="none"
              stroke="#D99A45"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="119.38"
              strokeDashoffset={119.38 - (119.38 * percentage) / 100}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute bottom-1 flex flex-col items-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 21V10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10V21" stroke="#D99A45" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M2 21H22" stroke="#D99A45" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M9 21V15C9 13.3431 10.3431 12 12 12C13.6569 12 15 13.3431 15 15V21" stroke="#D99A45" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M12 16V18" stroke="#C86B32" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </MetricCard>
  );
}
