"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { useSystemSettings } from "@/lib/system-settings";
import { PageHeader } from "@/components/shared/page-header";
import { updateLotAction, deleteLotAction } from "@/actions/lots";
import { showToast } from "@/lib/toast";
import { LOT_STATUS_LABELS, LOT_STATUS_COLORS, type Lot } from "@/types/lot";
import { cn } from "@/lib/utils";
import {
  Boxes,
  Plus,
  Search,
  Weight,
  Box,
  TreePine,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { ServerPagination } from "@/components/shared/pagination";
import { ModernSelect } from "@/components/shared/modern-select";

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "available", label: "Disponível" },
  { value: "carbonization", label: "Em Carbonização" },
  { value: "completed", label: "Finalizado" },
  { value: "cancelled", label: "Cancelado" },
];

export default function LotesPage() {
  const { lots, updateLot, deleteLot } = useData();
  const { activeWoodTypes } = useSystemSettings();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [woodFilter, setWoodFilter] = useState("all");

  // Estados de Paginação e Ordenação
  const [sortField, setSortField] = useState<"entryDate" | "peso" | "volume" | "code">("entryDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  // Modal Alterar / Editar Lote
  const [editingLot, setEditingLot] = useState<Lot | null>(null);
  const [editForm, setEditForm] = useState({
    code: "",
    woodType: "",
    supplier: "",
    woodOrigin: "",
    volumeM3: 0,
    initialWeightKg: 0,
    moisture: 20,
    notes: "",
  });
  const [isSavingLot, setIsSavingLot] = useState(false);

  // Modal Excluir Lote
  const [deletingLot, setDeletingLot] = useState<Lot | null>(null);
  const [isDeletingLot, setIsDeletingLot] = useState(false);

  const toggleSort = (field: "entryDate" | "peso" | "volume" | "code") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  const filtered = useMemo(() => {
    return lots.filter((l) => {
      const matchesSearch =
        !search.trim() ||
        l.code.toLowerCase().includes(search.toLowerCase()) ||
        l.woodType.toLowerCase().includes(search.toLowerCase()) ||
        l.supplier.toLowerCase().includes(search.toLowerCase()) ||
        l.woodOrigin.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const matchesWood = woodFilter === "all" || l.woodType === woodFilter;
      return matchesSearch && matchesStatus && matchesWood;
    });
  }, [lots, search, statusFilter, woodFilter]);

  const sortedLots = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let valA: any = a.code;
      let valB: any = b.code;
      if (sortField === "peso") {
        valA = a.initialWeightKg;
        valB = b.initialWeightKg;
      } else if (sortField === "volume") {
        valA = a.volumeM3;
        valB = b.volumeM3;
      } else if (sortField === "entryDate") {
        valA = new Date(a.entryDate || 0).getTime();
        valB = new Date(b.entryDate || 0).getTime();
      } else if (sortField === "code") {
        valA = a.code;
        valB = b.code;
      }
      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filtered, sortField, sortOrder]);

  const paginatedLots = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedLots.slice(start, start + pageSize);
  }, [sortedLots, currentPage, pageSize]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    lots.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return counts;
  }, [lots]);

  const activeLots = lots.filter((l) => l.status === "carbonization").length;

  // Abrir Modal de Edição
  const handleOpenEdit = (lot: Lot) => {
    setEditingLot(lot);
    setEditForm({
      code: lot.code,
      woodType: lot.woodType,
      supplier: lot.supplier || "",
      woodOrigin: lot.woodOrigin || "",
      volumeM3: lot.volumeM3,
      initialWeightKg: lot.initialWeightKg,
      moisture: lot.moisture,
      notes: lot.notes || "",
    });
  };

  // Salvar Alteração de Lote
  const handleSaveEditLot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLot) return;
    if (!editForm.code.trim()) {
      showToast("O código do lote é obrigatório.", "warning");
      return;
    }

    try {
      setIsSavingLot(true);
      const res = await updateLotAction(editingLot.id, {
        code: editForm.code.trim(),
        woodType: editForm.woodType,
        supplier: editForm.supplier.trim(),
        woodOrigin: editForm.woodOrigin.trim(),
        volumeM3: Number(editForm.volumeM3),
        initialWeightKg: Number(editForm.initialWeightKg),
        moisture: Number(editForm.moisture),
        notes: editForm.notes,
      });

      if (res.success) {
        updateLot(editingLot.id, {
          code: editForm.code.trim(),
          woodType: editForm.woodType,
          supplier: editForm.supplier.trim(),
          woodOrigin: editForm.woodOrigin.trim(),
          volumeM3: Number(editForm.volumeM3),
          initialWeightKg: Number(editForm.initialWeightKg),
          moisture: Number(editForm.moisture),
          notes: editForm.notes,
        });
        showToast(`Lote ${editForm.code} atualizado com sucesso!`, "success");
        setEditingLot(null);
      } else {
        showToast(res.error || "Erro ao atualizar lote.", "error");
      }
    } catch {
      showToast("Falha de comunicação ao atualizar lote.", "error");
    } finally {
      setIsSavingLot(false);
    }
  };

  // Abrir Modal de Exclusão
  const handleOpenDelete = (lot: Lot) => {
    setDeletingLot(lot);
  };

  // Confirmar Exclusão de Lote
  const handleConfirmDeleteLot = async () => {
    if (!deletingLot) return;
    try {
      setIsDeletingLot(true);
      const res = await deleteLotAction(deletingLot.id);
      if (res.success) {
        deleteLot(deletingLot.id);
        showToast(`Lote ${deletingLot.code} removido com sucesso!`, "success");
        setDeletingLot(null);
      } else {
        showToast(res.error || "Erro ao excluir lote.", "error");
      }
    } catch {
      showToast("Falha de comunicação ao excluir lote.", "error");
    } finally {
      setIsDeletingLot(false);
    }
  };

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
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Lote
        </Link>
      </div>

      {/* Status pills and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {STATUS_FILTERS.map((sf) => {
            const isActive = statusFilter === sf.value;
            const count = sf.value === "all" ? lots.length : statusCounts[sf.value] || 0;
            if (sf.value !== "all" && count === 0) return null;
            return (
              <button
                key={sf.value}
                onClick={() => setStatusFilter(sf.value)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer",
                  isActive
                    ? "bg-brasa text-carvao-profundo font-bold shadow-sm"
                    : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                )}
              >
                {sf.label}
                <span
                  className={cn(
                    "text-[10px] font-bold px-1.5 py-0.2 rounded-full",
                    isActive
                      ? "bg-carvao-profundo/20 text-carvao-profundo"
                      : "bg-superficie-elevada text-texto-secundario"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Wood Species Dropdown Filter */}
        <div className="w-56 shrink-0 self-start sm:self-auto">
          <ModernSelect
            size="sm"
            value={woodFilter}
            onChange={(val) => setWoodFilter(val)}
            options={[
              { value: "all", label: "Todas as Espécies" },
              ...activeWoodTypes.map((w) => ({ value: w, label: w })),
            ]}
          />
        </div>
      </div>

      {/* Search and Sort Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar por código, fornecedor, espécie ou origem..."
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>

        {/* Quick Sorting Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
          <span className="text-texto-secundario text-xs flex items-center gap-1 shrink-0 mr-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-brasa" />
            Ordenar:
          </span>
          {[
            { id: "entryDate", label: "Data de Entrada" },
            { id: "peso", label: "Peso Inicial" },
            { id: "volume", label: "Volume m³" },
            { id: "code", label: "Código" },
          ].map((s) => {
            const active = sortField === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSort(s.id as any)}
                className={cn(
                  "flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold shrink-0 cursor-pointer transition-all",
                  active
                    ? "bg-madeira/40 border-brasa text-texto shadow-xs"
                    : "bg-superficie border-madeira/40 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                )}
              >
                {s.label}
                {active && (
                  sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-brasa" /> : <ArrowDown className="w-3 h-3 text-brasa" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lots grid */}
      {paginatedLots.length > 0 ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginatedLots.map((lot, i) => {
              const statusStyle = LOT_STATUS_COLORS[lot.status];
              return (
                <motion.div
                  key={lot.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                  className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all shadow-sm"
                >
                  {/* Header com Ações */}
                  <div className="flex items-start justify-between mb-4 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50">
                        <Boxes className="w-5 h-5 text-ambar" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-texto truncate">{lot.code}</h3>
                        <p className="text-[11px] text-texto-secundario flex items-center gap-1 truncate">
                          <TreePine className="w-3 h-3 text-verde-ambiental shrink-0" />
                          <span className="truncate">{lot.woodType}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold",
                          statusStyle.bg,
                          statusStyle.text
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            statusStyle.dot,
                            lot.status === "carbonization" && "animate-pulse"
                          )}
                        />
                        {LOT_STATUS_LABELS[lot.status]}
                      </span>

                      {/* Botões de Alterar e Excluir com Ícones */}
                      <div className="flex items-center gap-1 ml-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(lot)}
                          className="p-1 rounded-lg bg-superficie-elevada hover:bg-superficie text-texto-secundario hover:text-brasa border border-madeira/40 transition-colors cursor-pointer"
                          title="Alterar lote de madeira"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(lot)}
                          className="p-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                          title="Excluir lote"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold flex items-center gap-1">
                        <Box className="w-3 h-3" /> Volume
                      </span>
                      <span className="text-sm font-bold text-texto">{lot.volumeM3} m³</span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold flex items-center gap-1">
                        <Weight className="w-3 h-3" /> Peso Total
                      </span>
                      <span className="text-sm font-bold text-texto">
                        {(lot.initialWeightKg / 1000).toLocaleString("pt-BR", {
                          minimumFractionDigits: 1,
                        })}{" "}
                        t
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">
                        Umidade
                      </span>
                      <span className="text-sm font-bold text-texto">{lot.moisture}%</span>
                    </div>
                  </div>

                  {/* Indicadores Florestais: Matéria-Seca e Saldo */}
                  <div className="flex items-center justify-between p-2 rounded-xl bg-superficie-elevada/60 border border-madeira/30 text-[11px] mb-3">
                    <span className="text-texto-secundario">
                      Matéria-Seca: <strong className="text-texto">{(((lot.dryWeightKg ?? (lot.initialWeightKg * (1 - lot.moisture / 100)))) / 1000).toFixed(1)} t</strong>
                    </span>
                    <span className="text-texto-secundario">
                      Saldo Pátio: <strong className="text-brasa">{(((lot.remainingWeightKg ?? lot.initialWeightKg)) / 1000).toFixed(1)} t</strong>
                    </span>
                  </div>

                  {/* Info Footer com Rastreabilidade DOF/NF */}
                  <div className="pt-2.5 border-t border-madeira/30 flex items-center justify-between text-[11px] text-texto-secundario">
                    <span className="truncate max-w-[150px]">
                      {lot.dofNumber ? (
                        <span className="text-sky-400 font-semibold" title={lot.dofNumber}>
                          {lot.dofNumber}
                        </span>
                      ) : (
                        <span>Fornecedor: <strong className="text-texto">{lot.supplier}</strong></span>
                      )}
                    </span>
                    <span>{lot.entryDate}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Paginação */}
          <ServerPagination
            currentPage={currentPage}
            totalPages={Math.ceil(sortedLots.length / pageSize) || 1}
            totalItems={sortedLots.length}
            pageSize={pageSize}
            onPageChange={(p) => setCurrentPage(p)}
            onPageSizeChange={(ps) => {
              setPageSize(ps);
              setCurrentPage(1);
            }}
            pageSizeOptions={[6, 9, 18, 30]}
          />
        </div>
      ) : (
        <div className="p-12 text-center bg-superficie rounded-2xl border border-madeira/50">
          <Boxes className="w-8 h-8 text-madeira-clara mx-auto mb-2" />
          <p className="text-sm font-bold text-texto">Nenhum lote encontrado</p>
          <p className="text-xs text-texto-secundario mt-1">
            Tente ajustar os filtros de busca ou cadastre um novo lote.
          </p>
        </div>
      )}

      {/* ── MODAL ALTERAR / EDITAR LOTE ── */}
      <AnimatePresence>
        {editingLot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl border border-madeira/60 p-6 sm:p-7 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
              <div className="flex items-center justify-between border-b border-madeira/40 pb-3">
                <div className="flex items-center gap-2.5">
                  <Boxes className="w-5 h-5 text-ambar" />
                  <h3 className="text-base font-bold text-texto">
                    Alterar Lote {editingLot.code}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingLot(null)}
                  className="p-1.5 hover:bg-superficie-elevada rounded-lg text-texto-secundario hover:text-texto transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditLot} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Código do Lote</label>
                    <input
                      type="text"
                      required
                      value={editForm.code}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, code: e.target.value }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Espécie de Madeira</label>
                    <ModernSelect
                      size="sm"
                      value={editForm.woodType}
                      onChange={(val) => setEditForm((prev) => ({ ...prev, woodType: val }))}
                      options={activeWoodTypes.map((w) => ({ value: w, label: w }))}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Fornecedor</label>
                    <input
                      type="text"
                      value={editForm.supplier}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, supplier: e.target.value }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Origem / Fazenda</label>
                    <input
                      type="text"
                      value={editForm.woodOrigin}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, woodOrigin: e.target.value }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Volume (m³)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      step={0.1}
                      value={editForm.volumeM3}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, volumeM3: Number(e.target.value) }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-texto-secundario">Peso Inicial (kg)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      step={100}
                      value={editForm.initialWeightKg}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, initialWeightKg: Number(e.target.value) }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-texto-secundario">Umidade Média da Carga (%)</label>
                    <input
                      type="number"
                      required
                      min={5}
                      max={100}
                      step={0.5}
                      value={editForm.moisture}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, moisture: Number(e.target.value) }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-texto-secundario">Observações / Notas</label>
                    <textarea
                      rows={3}
                      value={editForm.notes}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, notes: e.target.value }))}
                      className="w-full bg-carvao-profundo/60 border border-madeira/50 rounded-xl px-3.5 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setEditingLot(null)}
                    className="px-4 py-2.5 rounded-xl border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingLot}
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    {isSavingLot ? "Salvando..." : "Salvar Alterações"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL EXCLUIR LOTE ── */}
      <AnimatePresence>
        {deletingLot && (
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
                  <h3 className="text-base font-bold text-texto">Excluir Lote de Madeira</h3>
                  <p className="text-xs text-texto-secundario">Esta operação removerá o lote do pátio e estoque.</p>
                </div>
              </div>

              <div className="p-3.5 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs space-y-1">
                <p className="text-texto font-bold">Código: {deletingLot.code}</p>
                <p className="text-texto-secundario text-[11px]">{deletingLot.woodType} • {(deletingLot.initialWeightKg / 1000).toFixed(1)}t • {deletingLot.volumeM3}m³</p>
                <p className="text-texto-secundario text-[11px]">Fornecedor: {deletingLot.supplier || "Não informado"}</p>
              </div>

              <p className="text-xs text-red-400">
                Tem certeza de que deseja prosseguir? O registro do lote será removido do sistema.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingLot(null)}
                  className="px-4 py-2 rounded-xl border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteLot}
                  disabled={isDeletingLot}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-all cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {isDeletingLot ? "Excluindo..." : "Confirmar Exclusão"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
