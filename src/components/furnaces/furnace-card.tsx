"use client";

import Link from "next/link";
import { Flame, Thermometer, Clock, ChevronRight, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";
import type { Furnace } from "@/types/furnace";
import { FURNACE_STATUS_LABELS, FURNACE_STATUS_COLORS } from "@/types/furnace";
import { motion } from "framer-motion";

interface FurnaceCardProps {
  furnace: Furnace;
  index?: number;
}

export function FurnaceCard({ furnace, index = 0 }: FurnaceCardProps) {
  const statusStyle = FURNACE_STATUS_COLORS[furnace.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
    >
      <Link
        href={`/fornos/${furnace.id}`}
        className="group flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
              <Flame className="w-5 h-5 text-brasa" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-texto">{furnace.name}</h3>
              <p className="text-[11px] text-texto-secundario">{furnace.code} — {furnace.location}</p>
            </div>
          </div>

          {/* Status badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border",
              statusStyle.bg,
              statusStyle.text,
              `border-current/20`
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot, furnace.status === "carbonization" && "animate-pulse")} />
            {FURNACE_STATUS_LABELS[furnace.status]}
          </span>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Temperature */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold mb-0.5">Temp.</span>
            <div className="flex items-center gap-1">
              <Thermometer className="w-3.5 h-3.5 text-brasa" />
              <span className="text-sm font-bold text-texto">
                {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—"}
              </span>
            </div>
          </div>

          {/* Batch */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold mb-0.5">Lote</span>
            <span className="text-sm font-bold text-texto truncate">
              {furnace.currentBatchCode ?? "—"}
            </span>
          </div>

          {/* Time */}
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold mb-0.5">Etapa</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-texto-secundario" />
              <span className="text-xs font-medium text-texto truncate">
                {furnace.currentStage ?? "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Progress */}
        {furnace.progressPercentage > 0 && (
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">Progresso</span>
              <span className="text-xs font-bold text-texto">{furnace.progressPercentage}%</span>
            </div>
            <ProgressBar value={furnace.progressPercentage} />
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-madeira/30 mt-auto">
          <div className="flex items-center gap-1.5">
            {!furnace.sensorOnline && (
              <span className="flex items-center gap-1 text-[10px] text-red-400 font-medium">
                <WifiOff className="w-3 h-3" />
                Sensor offline
              </span>
            )}
            {furnace.sensorOnline && furnace.operatorName && (
              <span className="text-[11px] text-texto-secundario">
                {furnace.operatorName}
              </span>
            )}
          </div>
          <span className="text-[11px] text-texto-secundario group-hover:text-brasa transition-colors flex items-center gap-0.5">
            Detalhes <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
