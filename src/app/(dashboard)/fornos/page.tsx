"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { canManageFurnaces } from "@/lib/permissions";
import { updateFurnaceAction, deleteFurnaceAction } from "@/actions/furnaces";
import { FurnaceCard } from "@/components/furnaces/furnace-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Search,
  Plus,
  Play,
  Info,
  StopCircle,
  FastForward,
  CheckCircle2,
  RotateCcw,
  Edit2,
  Trash2,
  X,
  AlertTriangle,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { ServerPagination } from "@/components/shared/pagination";
import { ModernSelect } from "@/components/shared/modern-select";
import type { Furnace } from "@/types/furnace";
import {
  validateFurnaceLotCapacity,
  estimatePeakTemperatureForDays,
} from "@/lib/furnace-validation";

const FURNACE_MODELS = [
  "Tradicional Superfície",
  "Rabo de Quente",
  "Cilíndrico Metálico",
  "Forno Retangular",
];

const FURNACE_TYPES = ["Alvenaria", "Metálico", "Híbrido"];

export default function FornosPage() {
  const { user } = useAuth();
  const canManage = canManageFurnaces(user?.role);
  const { furnaces, lots, updateFurnace, deleteFurnace, updateLot, addHistory } = useData();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"available" | "producing" | "finished" | "maintenance">("available");

  // Modal Iniciar Carbonização
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFurnace, setSelectedFurnace] = useState<Furnace | null>(null);
  const [selectedLotId, setSelectedLotId] = useState("");
  const [burnDays, setBurnDays] = useState<number>(3);

  // Modal Alterar / Editar Forno
  const [editingFurnace, setEditingFurnace] = useState<Furnace | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    capacityKg: 45000,
    maxTemperature: 500,
    model: "Tradicional Superfície",
    type: "Alvenaria",
    location: "Unidade Matriz",
  });
  const [isSavingFurnace, setIsSavingFurnace] = useState(false);

  // Modal Excluir Forno
  const [deletingFurnace, setDeletingFurnace] = useState<Furnace | null>(null);
  const [isDeletingFurnace, setIsDeletingFurnace] = useState(false);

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

  const selectedLotCapacityCheck = useMemo(() => {
    if (!selectedFurnace || !selectedLotId) return { valid: true };
    const lot = lots.find((l) => l.id === selectedLotId);
    if (!lot) return { valid: true };
    return validateFurnaceLotCapacity(selectedFurnace.capacityKg, lot.initialWeightKg);
  }, [selectedFurnace, selectedLotId, lots]);

  const handleStartProcess = () => {
    if (!selectedFurnace || !selectedLotId) return;

    const lot = lots.find((l) => l.id === selectedLotId);
    if (!lot) return;

    const check = validateFurnaceLotCapacity(selectedFurnace.capacityKg, lot.initialWeightKg);
    if (!check.valid) {
      showToast(check.message || "O lote excede a capacidade máxima do forno.", "error");
      return;
    }

    const now = new Date().toISOString();
    const safeDays = Math.max(1, Math.min(15, Number(burnDays) || 3));
    const thermalPreview = estimatePeakTemperatureForDays(safeDays, selectedFurnace.maxTemperature);

    // Atualiza Forno iniciando na 1ª fase com telemetria e timer programado
    updateFurnace(selectedFurnace.id, {
      status: "loading",
      currentBatchCode: lot.code,
      currentLotId: lot.id,
      currentStage: "Carregamento e Ignição",
      progressPercentage: 15,
      currentTemperature: 150,
      targetTemperature: Math.min(thermalPreview.maxTemp, 450),
      operationStartedAt: now,
      estimatedCompletionAt: new Date(Date.now() + safeDays * 24 * 3600 * 1000).toISOString(),
      operatorName: user?.name || "Operador de Turno",
    });

    // Atualiza Lote
    updateLot(lot.id, {
      status: "carbonization",
      furnaceId: selectedFurnace.id,
      furnaceName: selectedFurnace.name,
      startedAt: now,
      progressPercentage: 15,
    });

    showToast(`Carbonização iniciada no forno ${selectedFurnace.name} com lote ${lot.code}!`, "success", {
      title: "Forno Iniciado",
      notifyCenter: true,
      category: "forno",
      href: `/fornos/${selectedFurnace.id}`,
    });

    setIsModalOpen(false);
    setSelectedFurnace(null);
    setSelectedLotId("");
  };

  const handleStopFurnace = (furnace: Furnace) => {
    if (confirm(`Deseja realmente pausar o forno ${furnace.name}? O status mudará para 'Manutenção'.`)) {
      updateFurnace(furnace.id, { status: "maintenance" });
      showToast(`Forno ${furnace.name} colocado em manutenção.`, "warning", {
        title: "Forno em Manutenção",
        notifyCenter: true,
        category: "manutencao",
        href: `/fornos/${furnace.id}`,
      });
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
        operatorName: furnace.operatorName || user?.name || "Operador",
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
    setBurnDays(3);
    setIsModalOpen(true);
  };

  // Abrir Modal de Edição de Forno
  const handleOpenEditFurnace = (furnace: Furnace) => {
    setEditingFurnace(furnace);
    setEditForm({
      name: furnace.name,
      capacityKg: furnace.capacityKg,
      maxTemperature: furnace.maxTemperature ?? 500,
      model: furnace.model || "Tradicional Superfície",
      type: furnace.type || "Alvenaria",
      location: furnace.location || "Unidade Matriz",
    });
  };

  // Salvar Alteração de Forno
  const handleSaveEditFurnace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFurnace) return;
    if (!editForm.name.trim()) {
      showToast("O nome do forno é obrigatório.", "warning");
      return;
    }

    try {
      setIsSavingFurnace(true);
      const res = await updateFurnaceAction(editingFurnace.id, {
        name: editForm.name.trim(),
        capacityKg: Number(editForm.capacityKg),
        maxTemperature: Number(editForm.maxTemperature) || 500,
        model: editForm.model,
        type: editForm.type,
        location: editForm.location.trim(),
      });

      if (res.success) {
        updateFurnace(editingFurnace.id, {
          name: editForm.name.trim(),
          capacityKg: Number(editForm.capacityKg),
          maxTemperature: Number(editForm.maxTemperature) || 500,
          model: editForm.model,
          type: editForm.type,
          location: editForm.location.trim(),
        });
        showToast(`Forno ${editForm.name} atualizado com sucesso!`, "success");
        setEditingFurnace(null);
      } else {
        showToast(res.error || "Erro ao atualizar forno.", "error");
      }
    } catch {
      showToast("Falha de comunicação ao atualizar forno.", "error");
    } finally {
      setIsSavingFurnace(false);
    }
  };

  // Abrir Modal de Exclusão de Forno
  const handleOpenDeleteFurnace = (furnace: Furnace) => {
    setDeletingFurnace(furnace);
  };

  // Confirmar Exclusão de Forno
  const handleConfirmDeleteFurnace = async () => {
    if (!deletingFurnace) return;
    try {
      setIsDeletingFurnace(true);
      const res = await deleteFurnaceAction(deletingFurnace.id);
      if (res.success) {
        deleteFurnace(deletingFurnace.id);
        showToast(`Forno ${deletingFurnace.name} excluído com sucesso!`, "success");
        setDeletingFurnace(null);
      } else {
        showToast(res.error || "Erro ao excluir forno.", "error");
      }
    } catch {
      showToast("Falha de comunicação ao excluir forno.", "error");
    } finally {
      setIsDeletingFurnace(false);
    }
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
          description={`${furnaces.length} fornos cadastrados — Gerenciamento por status e especificações`}
        />
        {canManage && (
          <Link
            href="/fornos/novo"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Novo Forno
          </Link>
        )}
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
                <FurnaceCard
                  furnace={furnace}
                  index={i}
                  onEdit={canManage ? handleOpenEditFurnace : undefined}
                  onDelete={canManage ? handleOpenDeleteFurnace : undefined}
                />
                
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
                      <Link 
                        href="/monitoramento"
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
                        title="Supervisionar telemetria e ciclo no Monitoramento CORE"
                      >
                        <FastForward className="w-3.5 h-3.5" />
                        Supervisionar no Monitoramento ({furnace.progressPercentage}%)
                      </Link>
                      <button 
                        onClick={() => handleStopFurnace(furnace)}
                        className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-amber-400 hover:bg-amber-500/10 text-xs font-bold transition-all cursor-pointer"
                        title="Interrupção / Colocar em Manutenção"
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

      {/* ── MODAL INICIAR CARBONIZAÇÃO ── */}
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
                  Selecione um lote de madeira disponível para abastecer o forno{" "}
                  <strong>{selectedFurnace.name}</strong>{" "}
                  <span className="text-xs text-texto-secundario/80">
                    (Capacidade máx: {(selectedFurnace.capacityKg / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}t)
                  </span>.
                </p>
              </div>

              <div>
                <ModernSelect
                  label="Lote de Madeira Disponível"
                  value={selectedLotId}
                  onChange={(val) => setSelectedLotId(val)}
                  placeholder="Selecione um lote apto para abastecer..."
                  options={availableLots.map((lot) => {
                    const fits = validateFurnaceLotCapacity(selectedFurnace.capacityKg, lot.initialWeightKg).valid;
                    return {
                      value: lot.id,
                      label: `${lot.code} (${lot.woodType})`,
                      sublabel: `${lot.volumeM3}m³ • ${(lot.initialWeightKg / 1000).toFixed(1)} toneladas`,
                      badge: fits ? lot.woodType.split(" ")[0] : "Excede capacidade",
                    };
                  })}
                  searchable={availableLots.length > 3}
                />
                {!selectedLotCapacityCheck.valid && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-400">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{selectedLotCapacityCheck.message}</span>
                  </div>
                )}
                {availableLots.length === 0 && (
                  <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" />
                    Não há lotes disponíveis. Cadastre um novo lote primeiro.
                  </p>
                )}
              </div>

              {/* Display Box de Dias de Queima + Simulação de Temperatura */}
              {(() => {
                const thermal = estimatePeakTemperatureForDays(burnDays, selectedFurnace.maxTemperature);
                const endDate = new Date(Date.now() + burnDays * 24 * 3600 * 1000);
                return (
                  <div className="rounded-2xl bg-superficie-elevada/80 border border-madeira/50 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-texto block">Tempo de Queima (Dias)</span>
                        <span className="text-[11px] text-texto-secundario">
                          As etapas avançam automaticamente pelo timer
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-carvao-profundo/70 border border-madeira/60 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => setBurnDays((d) => Math.max(1, d - 1))}
                          className="w-7 h-7 rounded-lg bg-superficie hover:bg-madeira/40 text-texto font-bold text-sm cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={burnDays}
                          onChange={(e) => setBurnDays(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
                          className="w-12 text-center bg-transparent text-sm font-black text-brasa outline-none font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setBurnDays((d) => Math.min(15, d + 1))}
                          className="w-7 h-7 rounded-lg bg-superficie hover:bg-madeira/40 text-texto font-bold text-sm cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-madeira/30 text-xs">
                      <div>
                        <span className="text-[10px] uppercase text-texto-secundario font-bold block">
                          Previsão de Término
                        </span>
                        <span className="font-semibold text-texto">
                          {endDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} ({burnDays * 24}h)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase text-texto-secundario font-bold block">
                          Pico Estimado / Limite
                        </span>
                        <span className={cn("font-bold font-mono", thermal.isOverheating ? "text-red-400" : "text-emerald-400")}>
                          ~{thermal.peakTemp}°C / {thermal.maxTemp}°C
                        </span>
                      </div>
                    </div>

                    {thermal.isOverheating && (
                      <div className="flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/30 p-2.5 text-[11px] text-red-400">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          Atenção: permanecer {burnDays} dias pode causar superaquecimento acima do limite ({thermal.maxTemp}°C) do forno.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 flex items-center justify-center px-4 py-3 rounded-xl bg-superficie-elevada border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleStartProcess}
                  disabled={!selectedLotId || !selectedLotCapacityCheck.valid}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brasa text-white text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Iniciar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL ALTERAR / EDITAR FORNO ── */}
      <AnimatePresence>
        {editingFurnace && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl border border-madeira/60 p-6 sm:p-7 shadow-2xl flex flex-col gap-5"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2.5">
                  <Flame className="w-5 h-5 text-brasa" />
                  <h3 className="text-base font-bold text-texto">
                    Alterar Forno {editingFurnace.code}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingFurnace(null)}
                  className="p-1.5 hover:bg-superficie-elevada rounded-lg text-texto-secundario hover:text-texto transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditFurnace} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-texto-secundario">Nome de Identificação</label>
                    <input
                      type="text"
                      required
                      value={editForm.name}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex: Forno Bateria A - 01"
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Modelo do Forno</label>
                    <ModernSelect
                      size="sm"
                      value={editForm.model}
                      onChange={(val) => setEditForm((prev) => ({ ...prev, model: val }))}
                      options={FURNACE_MODELS.map((m) => ({ value: m, label: m }))}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Tipo Estrutural</label>
                    <ModernSelect
                      size="sm"
                      value={editForm.type}
                      onChange={(val) => setEditForm((prev) => ({ ...prev, type: val }))}
                      options={FURNACE_TYPES.map((t) => ({ value: t, label: t }))}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Capacidade Nominal (kg)</label>
                    <input
                      type="number"
                      required
                      min={1000}
                      step={500}
                      value={editForm.capacityKg}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, capacityKg: Number(e.target.value) }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Limite Máx. Temperatura (°C)</label>
                    <input
                      type="number"
                      required
                      min={100}
                      max={1200}
                      step={10}
                      value={editForm.maxTemperature}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, maxTemperature: Number(e.target.value) }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors font-mono"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-texto-secundario">Localização / Bateria</label>
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, location: e.target.value }))}
                      placeholder="Ex: Bateria Sul 01"
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setEditingFurnace(null)}
                    className="px-4 py-2.5 rounded-xl border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingFurnace}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    {isSavingFurnace ? "Salvando..." : "Salvar Alterações"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL EXCLUIR FORNO ── */}
      <AnimatePresence>
        {deletingFurnace && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-superficie rounded-3xl border border-red-500/40 p-6 shadow-2xl flex flex-col gap-4"
            >
              <div className="flex items-center gap-3 text-red-400">
                <div className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-2xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-texto">Excluir Forno Industrial</h3>
                  <p className="text-xs text-texto-secundario">Esta operação removerá o forno da planta ativa.</p>
                </div>
              </div>

              <div className="p-3.5 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs space-y-1">
                <p className="text-texto font-bold">{deletingFurnace.name}</p>
                <p className="text-texto-secundario font-mono text-[11px]">{deletingFurnace.code} • {(deletingFurnace.capacityKg / 1000).toFixed(1)}t</p>
                <p className="text-texto-secundario text-[11px]">{deletingFurnace.location || "Unidade Matriz"}</p>
              </div>

              <p className="text-xs text-red-400">
                Tem certeza de que deseja prosseguir? O registro do forno será desativado no banco de dados.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingFurnace(null)}
                  className="px-4 py-2 rounded-xl border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteFurnace}
                  disabled={isDeletingFurnace}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-all cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {isDeletingFurnace ? "Excluindo..." : "Confirmar Exclusão"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
