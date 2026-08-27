"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/data-context";
import { FurnaceCard } from "@/components/furnaces/furnace-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Search, Plus, Play, Info, Settings, Calendar, History, StopCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import type { Furnace, FurnaceOperationalStatus } from "@/types/furnace";

export default function FornosPage() {
  const { furnaces, lots, updateFurnace, updateLot } = useData();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"available" | "producing" | "finished" | "maintenance">("available");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFurnace, setSelectedFurnace] = useState<Furnace | null>(null);
  const [selectedLotId, setSelectedLotId] = useState("");

  const filtered = useMemo(() => {
    return furnaces.filter((f) => {
      const matchesSearch =
        !search.trim() ||
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.code.toLowerCase().includes(search.toLowerCase()) ||
        f.location.toLowerCase().includes(search.toLowerCase());

      const matchesTab = f.status === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [furnaces, search, activeTab]);

  const availableLots = useMemo(() => lots.filter((l) => l.status === "available"), [lots]);

  const handleStartProcess = () => {
    if (!selectedFurnace || !selectedLotId) return;

    const lot = lots.find((l) => l.id === selectedLotId);
    if (!lot) return;

    const now = new Date().toISOString();

    // Atualiza Forno
    updateFurnace(selectedFurnace.id, {
      status: "producing",
      currentBatchCode: lot.code,
      currentLotId: lot.id,
      currentStage: "Carregamento",
      progressPercentage: 5,
      operationStartedAt: now,
      operatorName: "Operador Atual", // Em um app real, viria do AuthContext
    });

    // Atualiza Lote
    updateLot(lot.id, {
      status: "carbonization",
      furnaceId: selectedFurnace.id,
      furnaceName: selectedFurnace.name,
      startedAt: now,
    });

    setIsModalOpen(false);
    setSelectedFurnace(null);
    setSelectedLotId("");
  };

  const handleStopFurnace = (furnace: Furnace) => {
    if (confirm(`Deseja realmente parar o forno ${furnace.name}? Isso mudará seu status para 'Manutenção'.`)) {
      updateFurnace(furnace.id, { status: "maintenance" });
    }
  };

  const openModal = (furnace: Furnace) => {
    setSelectedFurnace(furnace);
    setSelectedLotId("");
    setIsModalOpen(true);
  };

  const tabs = [
    { id: "available", label: "Livres", count: furnaces.filter((f) => f.status === "available").length },
    { id: "producing", label: "Produzindo", count: furnaces.filter((f) => f.status === "producing").length },
    { id: "finished", label: "Finalizados", count: furnaces.filter((f) => f.status === "finished").length },
    { id: "maintenance", label: "Manutenção", count: furnaces.filter((f) => f.status === "maintenance").length },
  ] as const;

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="Fornos"
          description={`${furnaces.length} fornos cadastrados — Gerenciamento por status`}
        />
        <Link
          href="/fornos/novo"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-white text-sm font-semibold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Forno
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 border-b border-madeira/30">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all relative whitespace-nowrap",
              activeTab === t.id ? "text-brasa" : "text-texto-secundario hover:text-texto"
            )}
          >
            {t.label}
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-[10px] font-bold",
                activeTab === t.id ? "bg-brasa/20 text-brasa" : "bg-superficie-elevada text-texto-secundario"
              )}
            >
              {t.count}
            </span>
            {activeTab === t.id && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-brasa rounded-t-full"
              />
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, código ou localização..."
          className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
        />
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((furnace, i) => (
            <div key={furnace.id} className="relative group">
              <FurnaceCard furnace={furnace} index={i} />
              
              {/* Overlay Actions based on Tab */}
              {activeTab === "available" && (
                <div className="mt-3">
                  <button
                    onClick={() => openModal(furnace)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-verde-ambiental text-white text-sm font-bold shadow-lg shadow-verde-ambiental/20 hover:bg-verde-ambiental/90 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Iniciar Carbonização
                  </button>
                </div>
              )}
              
              {activeTab === "producing" && (
                <div className="mt-3 flex gap-2">
                  <button 
                    onClick={() => handleStopFurnace(furnace)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-ambar text-white text-xs font-bold shadow-lg hover:bg-ambar/90 transition-all"
                  >
                    <StopCircle className="w-3.5 h-3.5" />
                    Parar Produção
                  </button>
                  <Link href={`/fornos/${furnace.id}`} className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-texto text-xs font-bold hover:bg-superficie-elevada transition-all">
                    Detalhes
                  </Link>
                </div>
              )}
              
              {activeTab === "finished" && (
                <div className="mt-3">
                  <Link href={`/fornos/${furnace.id}`} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500/10 text-blue-400 text-sm font-bold border border-blue-500/20 hover:bg-blue-500/20 transition-all">
                    <History className="w-4 h-4" />
                    Visualizar Histórico
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nenhum forno encontrado"
          description="Nenhum forno com os filtros atuais."
          actionLabel="Limpar busca"
          onAction={() => setSearch("")}
        />
      )}

      {/* Modal Iniciar Carbonização */}
      <AnimatePresence>
        {isModalOpen && selectedFurnace && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl shadow-2xl border border-madeira/50 p-6 sm:p-8 flex flex-col gap-6"
            >
              <div>
                <h2 className="text-xl font-bold text-texto">Iniciar Carbonização</h2>
                <p className="text-sm text-texto-secundario mt-1">
                  Selecione um lote de madeira disponível para abastecer o forno <strong>{selectedFurnace.name}</strong>.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-2 block">
                  Lote de Madeira
                </label>
                <select
                  value={selectedLotId}
                  onChange={(e) => setSelectedLotId(e.target.value)}
                  className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-3 text-sm text-texto focus:outline-none focus:border-brasa transition-colors"
                >
                  <option value="">— Selecione um lote —</option>
                  {availableLots.map((lot) => (
                    <option key={lot.id} value={lot.id}>
                      {lot.code} ({lot.woodType}) - {lot.volumeM3}m³ / {(lot.initialWeightKg / 1000).toFixed(1)}t
                    </option>
                  ))}
                </select>
                {availableLots.length === 0 && (
                  <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" />
                    Não há lotes disponíveis. Cadastre um novo lote primeiro.
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 flex items-center justify-center px-4 py-3 rounded-xl bg-superficie-elevada border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleStartProcess}
                  disabled={!selectedLotId}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brasa text-white text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 disabled:opacity-50 transition-all"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Iniciar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
