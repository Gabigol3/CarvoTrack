"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ProgressBar } from "@/components/shared/progress-bar";
import { LOT_STATUS_LABELS, LOT_STATUS_COLORS } from "@/types/lot";
import { cn } from "@/lib/utils";
import { Boxes, Plus, Search, Calendar, Weight, Droplet, Box } from "lucide-react";
import Link from "next/link";

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "available", label: "Disponível" },
  { value: "carbonization", label: "Em Carbonização" },
  { value: "completed", label: "Finalizado" },
  { value: "cancelled", label: "Cancelado" },
];

export default function LotesPage() {
  const { lots } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return lots.filter((l) => {
      const matchesSearch =
        !search.trim() ||
        l.code.toLowerCase().includes(search.toLowerCase()) ||
        l.woodType.toLowerCase().includes(search.toLowerCase()) ||
        l.supplier.toLowerCase().includes(search.toLowerCase()) ||
        l.woodOrigin.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [lots, search, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    lots.forEach((l) => { counts[l.status] = (counts[l.status] || 0) + 1; });
    return counts;
  }, [lots]);

  const activeLots = lots.filter((l) => l.status === "carbonization").length;

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="Lotes de Madeira"
          description={`${lots.length} lotes registrados — ${activeLots} em carbonização`}
        />
        <Link
          href="/lotes/novo"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-white text-sm font-semibold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Lote
        </Link>
      </div>

      {/* Status pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {STATUS_FILTERS.map((sf) => {
          const isActive = statusFilter === sf.value;
          const count = sf.value === "all" ? lots.length : (statusCounts[sf.value] || 0);
          if (sf.value !== "all" && count === 0) return null;
          return (
            <button
              key={sf.value}
              onClick={() => setStatusFilter(sf.value)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0",
                isActive
                  ? "bg-brasa/15 text-brasa border border-brasa/30"
                  : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
              )}
            >
              {sf.label}
              <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-full", isActive ? "bg-brasa/20 text-brasa" : "bg-superficie-elevada text-texto-secundario")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por código, fornecedor ou origem..."
          className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
        />
      </div>

      {/* Lots grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((lot, i) => {
            const statusStyle = LOT_STATUS_COLORS[lot.status];
            return (
              <motion.div
                key={lot.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
                className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
                      <Boxes className="w-5 h-5 text-ambar" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-texto">{lot.code}</h3>
                      <p className="text-[11px] text-texto-secundario">{lot.woodType}</p>
                    </div>
                  </div>
                  <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold", statusStyle.bg, statusStyle.text)}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot, lot.status === "carbonization" && "animate-pulse")} />
                    {LOT_STATUS_LABELS[lot.status]}
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold flex items-center gap-1">
                      <Box className="w-3 h-3" /> Volume
                    </span>
                    <span className="text-sm font-bold text-texto">{lot.volumeM3} m³</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold flex items-center gap-1">
                      <Weight className="w-3 h-3" /> Peso
                    </span>
                    <span className="text-sm font-bold text-texto">{(lot.initialWeightKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold flex items-center gap-1">
                      <Droplet className="w-3 h-3" /> Umidade
                    </span>
                    <span className="text-sm font-bold text-texto">{lot.moisture}%</span>
                  </div>
                </div>

                {/* Origin / Supplier */}
                <div className="flex flex-col gap-1 mb-3">
                  <p className="text-[11px] text-texto-secundario truncate">🏢 {lot.supplier}</p>
                  <p className="text-[11px] text-texto-secundario truncate">📍 {lot.woodOrigin}</p>
                </div>

                {/* Progress */}
                {lot.progressPercentage > 0 && lot.status !== "completed" && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">Progresso Carbonização</span>
                      <span className="text-xs font-bold text-texto">{lot.progressPercentage}%</span>
                    </div>
                    <ProgressBar value={lot.progressPercentage} />
                  </div>
                )}

                {/* Completion info */}
                {lot.status === "completed" && lot.finalWeightKg !== null && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-verde-ambiental/10 border border-verde-ambiental/20 mb-3">
                    <span className="text-xs text-verde-ambiental font-semibold">Rendimento final</span>
                    <span className="text-sm font-bold text-verde-ambiental">{lot.yieldPercentage?.toFixed(1)}%</span>
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-madeira/30 mt-auto">
                  <div className="flex items-center gap-1 text-[11px] text-texto-secundario">
                    <Calendar className="w-3 h-3" />
                    Entrada: {new Date(lot.entryDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhum lote encontrado"
          description="Ajuste os filtros ou cadastre um novo lote de madeira."
          actionLabel="Limpar filtros"
          onAction={() => { setSearch(""); setStatusFilter("all"); }}
        />
      )}
    </motion.div>
  );
}
