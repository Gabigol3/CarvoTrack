"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/data-context";
import { FurnaceCard } from "@/components/furnaces/furnace-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Search, Plus, Play, Info, History, StopCircle, FastForward, CheckCircle2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import type { Furnace } from "@/types/furnace";
import { showToast } from "@/lib/toast";
import { ServerPagination } from "@/components/shared/pagination";

export default function FornosPage() {
  const { furnaces, lots, updateFurnace, updateLot, addHistory } = useData();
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

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const paginatedFurnaces = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const availableLots = useMemo(() => lots.filter((l) => l.status === "available"), [lots]);

  const handleStartProcess = () => {
    if (!selectedFurnace || !selectedLotId) return;

    const lot = lots.find((l) => l.id === selectedLotId);
    if (!lot) return;

    const now = new Date().toISOString();

    // Atualiza Forno iniciando na 1ª fase com telemetria
    updateFurnace(selectedFurnace.id, {
      status: "producing",
      currentBatchCode: lot.code,
      currentLotId: lot.id,
      currentStage: "Carregamento e Ignição",
      progressPercentage: 15,
      currentTemperature: 150,
      targetTemperature: 450,
      operationStartedAt: now,
      estimatedCompletionAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
      operatorName: "Operador de Turno",
    });

    // Atualiza Lote
    updateLot(lot.id, {
      status: "carbonization",
      furnaceId: selectedFurnace.id,
      furnaceName: selectedFurnace.name,
      startedAt: now,
      progressPercentage: 15,
    });

    showToast(`Carbonização iniciada no forno ${selectedFurnace.name}!`, "success");

    setIsModalOpen(false);
    setSelectedFurnace(null);
    setSelectedLotId("");
  };

  const handleAdvanceStage = (furnace: Furnace) => {
    const lot = lots.find((l) => l.id === furnace.currentLotId);
    let nextStage = "Secagem e Desidratação";
    let nextStatus: Furnace["status"] = "drying";
    let nextPct = 40;
    let nextTemp = 240;

    if (furnace.progressPercentage < 25) {
      nextStage = "Secagem e Desidratação";
      nextStatus = "drying";
      nextPct = 40;
      nextTemp = 240;
    } else if (furnace.progressPercentage < 55) {
      nextStage = "Carbonização e Pirólise Ativa";
      nextStatus = "carbonization";
      nextPct = 70;
      nextTemp = 465;
    } else if (furnace.progressPercentage < 85) {
      nextStage = "Resfriamento e Vedação";
      nextStatus = "cooling";
      nextPct = 90;
      nextTemp = 140;
    } else {
      nextStage = "Concluído / Pronto para Descarga";
      nextStatus = "finished";
      nextPct = 100;
      nextTemp = 38;
    }

    updateFurnace(furnace.id, {
      status: nextStatus,
      currentStage: nextStage,
      progressPercentage: nextPct,
      currentTemperature: nextTemp,
    });

    if (lot) {
      updateLot(lot.id, {
        progressPercentage: nextPct,
        status: nextPct === 100 ? "completed" : "carbonization",
        completedAt: nextPct === 100 ? new Date().toISOString() : undefined,
      });
    }

    showToast(`Forno ${furnace.name}: avançado para ${nextStage} (${nextPct}%).`, "success");
  };

  const handleStopFurnace = (furnace: Furnace) => {
    if (confirm(`Deseja realmente pausar o forno ${furnace.name}? O status mudará para 'Manutenção'.`)) {
      updateFurnace(furnace.id, { status: "maintenance" });
      showToast(`Forno ${furnace.name} colocado em manutenção.`, "warning");
    }
  };

  const handleReleaseMaintenance = (furnace: Furnace) => {
    updateFurnace(furnace.id, {
      status: "available",
      currentStage: null,
      progressPercentage: 0,
      currentBatchCode: null,
      currentLotId: null,
      currentTemperature: 28,
    });
    showToast(`Forno ${furnace.name} liberado para nova operação!`, "success");
  };

  const handleUnloadFinished = (furnace: Furnace) => {
    const lot = lots.find((l) => l.id === furnace.currentLotId);
    const now = new Date().toISOString();

    if (lot) {
      const yieldPct = 33.2;
      const finalWeight = lot.initialWeightKg * (yieldPct / 100);

      updateLot(lot.id, {
        status: "completed",
        progressPercentage: 100,
        completedAt: now,
        finalWeightKg: finalWeight,
        yieldPercentage: yieldPct,
      });

      addHistory({
        id: `hist_${Date.now()}`,
        furnaceId: furnace.id,
        furnaceName: furnace.name,
        lotId: lot.id,
        lotCode: lot.code,
        startedAt: furnace.operationStartedAt || now,
        completedAt: now,
        totalTimeHours: 72,
        operatorName: furnace.operatorName || "Operador",
        notes: "Batelada descarregada com sucesso.",
        result: "success",
        createdAt: now,
      });
    }

    updateFurnace(furnace.id, {
      status: "available",
      currentStage: null,
      progressPercentage: 0,
      currentBatchCode: null,
      currentLotId: null,
      currentTemperature: 28,
      totalBatches: (furnace.totalBatches || 0) + 1,
    });

    showToast(`Forno ${furnace.name} descarregado e liberado para novo ciclo!`, "success");
  };

  const openModal = (furnace: Furnace) => {
    setSelectedFurnace(furnace);
    setSelectedLotId("");
    setIsModalOpen(true);
  };

  const tabs = [
    { id: "available", label: "Livres", count: furnaces.filter((f) => f.status === "available").length },
    { id: "producing", label: "Produzindo", count: furnaces.filter((f) => ["producing", "drying", "carbonization", "cooling", "loading"].includes(f.status)).length },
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
              "flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all relative whitespace-nowrap cursor-pointer",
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
      {paginatedFurnaces.length > 0 ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginatedFurnaces.map((furnace, i) => (
            <div key={furnace.id} className="relative group flex flex-col justify-between">
              <FurnaceCard furnace={furnace} index={i} />
              
              {/* Overlay Actions based on Tab */}
              {activeTab === "available" && (
                <div className="mt-3">
                  <button
                    onClick={() => openModal(furnace)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-verde-ambiental text-white text-sm font-bold shadow-lg shadow-verde-ambiental/20 hover:bg-verde-ambiental/90 transition-all cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Iniciar Carbonização
                  </button>
                </div>
              )}
              
              {activeTab === "producing" && (
                <div className="mt-3 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleAdvanceStage(furnace)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
                      title="Avançar etapa do ciclo de carbonização"
                    >
                      <FastForward className="w-3.5 h-3.5" />
                      Avançar Etapa ({furnace.progressPercentage}%)
                    </button>
                    <button 
                      onClick={() => handleStopFurnace(furnace)}
                      className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-amber-400 hover:bg-amber-500/10 text-xs font-bold transition-all cursor-pointer"
                      title="Pausar forno"
                    >
                      <StopCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
              
              {activeTab === "finished" && (
                <div className="mt-3 flex gap-2">
                  <button 
                    onClick={() => handleUnloadFinished(furnace)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-verde-ambiental text-white text-xs font-bold shadow-md hover:bg-verde-ambiental/90 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Descarregar Carvão
                  </button>
                  <Link href={`/fornos/${furnace.id}`} className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-texto text-xs font-bold hover:bg-superficie-elevada transition-all">
                    Detalhes
                  </Link>
                </div>
              )}

              {activeTab === "maintenance" && (
                <div className="mt-3 flex gap-2">
                  <button 
                    onClick={() => handleReleaseMaintenance(furnace)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-500 text-white text-xs font-bold shadow-md hover:bg-blue-600 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Liberar Forno
                  </button>
                  <Link href={`/fornos/${furnace.id}`} className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-texto text-xs font-bold hover:bg-superficie-elevada transition-all">
                    Detalhes
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Paginação do Grid de Fornos */}
        <ServerPagination
          currentPage={currentPage}
          totalPages={Math.ceil(filtered.length / pageSize) || 1}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={(p) => setCurrentPage(p)}
          onPageSizeChange={(ps) => {
            setPageSize(ps);
            setCurrentPage(1);
          }}
          pageSizeOptions={[6, 12, 24]}
        />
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
