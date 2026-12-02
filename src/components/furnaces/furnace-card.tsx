"use client";

import Link from "next/link";
import { Flame, Thermometer, ChevronRight, WifiOff, Edit2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";
import type { Furnace } from "@/types/furnace";
import { FURNACE_STATUS_LABELS, FURNACE_STATUS_COLORS } from "@/types/furnace";
import { motion } from "framer-motion";

interface FurnaceCardProps {
  furnace: Furnace;
  index?: number;
  onEdit?: (furnace: Furnace) => void;
  onDelete?: (furnace: Furnace) => void;
}

export function FurnaceCard({ furnace, index = 0, onEdit, onDelete }: FurnaceCardProps) {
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
        <div className="flex items-start justify-between mb-4 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
              <Flame className="w-5 h-5 text-brasa" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-texto truncate">{furnace.name}</h3>
              <p className="text-[11px] text-texto-secundario truncate">{furnace.code} — {furnace.location}</p>
            </div>
          </div>

          {/* Status badge & Ações com ícones */}
          <div className="flex items-center gap-1.5 shrink-0">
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

            {(onEdit || onDelete) && (
              <div 
                className="flex items-center gap-1 ml-1"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onEdit(furnace);
                    }}
                    className="p-1 rounded-lg bg-superficie-elevada hover:bg-superficie text-texto-secundario hover:text-brasa border border-madeira/40 transition-colors cursor-pointer"
                    title="Alterar especificações do forno"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onDelete(furnace);
                    }}
                    className="p-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                    title="Excluir forno"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Metrics row: Informações Gerais do Forno e do Lote */}
        <div className="grid grid-cols-3 gap-2.5 mb-4 p-2.5 rounded-xl bg-superficie-elevada/60 border border-madeira/30 text-xs">
          {/* Temperature */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold mb-0.5 truncate">Temp.</span>
            <div className="flex items-center gap-1 min-w-0">
              <Thermometer className="w-3 h-3 text-brasa shrink-0" />
              <span className="text-xs font-bold text-texto truncate">
                {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—"}
              </span>
            </div>
          </div>

          {/* Lote Associado */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold mb-0.5 truncate">Lote</span>
            <span className={cn("text-xs font-bold truncate block", furnace.currentBatchCode ? "text-amber-400" : "text-texto-secundario")}>
              {furnace.currentBatchCode ?? "Livre"}
            </span>
          </div>

          {/* Capacidade do Forno */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold mb-0.5 truncate">Capacidade</span>
            <span className="text-xs font-bold text-texto truncate">
              {(furnace.capacityKg / 1000).toFixed(0)}t
            </span>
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
