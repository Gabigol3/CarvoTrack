"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/types/order";
import type { OrderStatus, Order } from "@/types/order";
import { cn } from "@/lib/utils";
import {
  ClipboardList,
  Plus,
  Search,
  Package,
  Calendar,
  User,
  ArrowUpDown,
  Phone,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  FileText,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { ViewToggle, type ViewMode } from "@/components/shared/view-toggle";
import { ServerPagination } from "@/components/shared/pagination";
import { ModernSelect } from "@/components/shared/modern-select";
import { showToast } from "@/lib/toast";

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "Pendente" },
  { value: "approved", label: "Aprovado" },
  { value: "producing", label: "Produzindo" },
  { value: "ready", label: "Pronto" },
  { value: "shipping", label: "Em Trânsito" },
  { value: "delivered", label: "Entregue" },
  { value: "cancelled", label: "Cancelado" },
];

type SortField = "code" | "clientName" | "weightKg" | "unitPrice" | "deliveryDeadline" | "status";

export default function EncomendasPage() {
  const { orders, updateOrder } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  
  // Ordenação
  const [sortField, setSortField] = useState<SortField>("deliveryDeadline");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal de Alteração Rápida de Status
  const [selectedOrderForStatus, setSelectedOrderForStatus] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>("pending");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q) ||
        o.productType.toLowerCase().includes(q) ||
        (o.clientContact && o.clientContact.toLowerCase().includes(q));
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const sortedOrders = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortField === "code") comparison = a.code.localeCompare(b.code);
      else if (sortField === "clientName") comparison = a.clientName.localeCompare(b.clientName);
      else if (sortField === "weightKg") comparison = a.weightKg - b.weightKg;
      else if (sortField === "unitPrice") comparison = (a.weightKg * a.unitPrice) - (b.weightKg * b.unitPrice);
      else if (sortField === "deliveryDeadline") comparison = new Date(a.deliveryDeadline).getTime() - new Date(b.deliveryDeadline).getTime();
      else if (sortField === "status") comparison = a.status.localeCompare(b.status);
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [filtered, sortField, sortDirection]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedOrders.slice(start, start + pageSize);
  }, [sortedOrders, currentPage, pageSize]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const pendingValue = orders
    .filter((o) => ["pending", "approved", "producing", "ready"].includes(o.status))
    .reduce((acc, o) => acc + (o.weightKg / 1000) * o.unitPrice, 0);

  const totalVolumeTons = orders.reduce((acc, o) => acc + (o.weightKg / 1000), 0);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleUpdateStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForStatus) return;

    await updateOrder(selectedOrderForStatus.id, {
      status: newStatus,
    });

    showToast(`Status da encomenda ${selectedOrderForStatus.code} atualizado para ${ORDER_STATUS_LABELS[newStatus]}!`, "success");
    setSelectedOrderForStatus(null);
  };

  return (
    <motion.div
      className="flex flex-col gap-6 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Gestão de Encomendas & Contratos"
          description={`${orders.length} pedidos em carteira (${totalVolumeTons.toFixed(1)} t) — R$ ${pendingValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })} em faturamento previsto`}
        />
        <div className="flex items-center gap-3">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <Link
            href="/encomendas/novo"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nova Encomenda
          </Link>
        </div>
      </div>

      {/* Barra de Filtros e Busca Rápida */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-superficie rounded-2xl border border-madeira/50 p-4">
        {/* Status pills scrollable */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar -mx-1 px-1">
          {STATUS_FILTERS.map((sf) => {
            const isActive = statusFilter === sf.value;
            const count = sf.value === "all" ? orders.length : (statusCounts[sf.value] || 0);
            if (sf.value !== "all" && count === 0) return null;
            return (
              <button
                key={sf.value}
                onClick={() => {
                  setStatusFilter(sf.value);
                  setCurrentPage(1);
                }}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer",
                  isActive
                    ? "bg-brasa text-carvao-profundo shadow-sm font-bold"
                    : "bg-superficie-elevada border border-madeira/40 text-texto-secundario hover:text-texto hover:border-madeira"
                )}
              >
                {sf.label}
                <span
                  className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                    isActive ? "bg-black/20 text-carvao-profundo" : "bg-superficie text-texto-secundario"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[280px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar por código, cliente ou produto..."
            className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario/70 focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Conteúdo Dinâmico: Tabela Avançada vs Cards */}
      {filtered.length > 0 ? (
        viewMode === "table" ? (
          /* Visualização em Tabela Avançada (Ideal para grandes volumes) */
          <div className="flex flex-col gap-4">
            <div className="w-full overflow-x-auto rounded-2xl border border-madeira/50 bg-superficie shadow-xl custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="border-b border-madeira/50 bg-superficie-elevada/60 text-[11px] font-bold uppercase tracking-wider text-texto-secundario">
                    <th className="py-3.5 px-4 cursor-pointer hover:text-texto" onClick={() => toggleSort("code")}>
                      <div className="flex items-center gap-1.5">
                        <span>Código</span>
                        <ArrowUpDown className="w-3 h-3 text-madeira-clara" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 cursor-pointer hover:text-texto" onClick={() => toggleSort("clientName")}>
                      <div className="flex items-center gap-1.5">
                        <span>Cliente / Contrato</span>
                        <ArrowUpDown className="w-3 h-3 text-madeira-clara" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4">Produto</th>
                    <th className="py-3.5 px-4 text-right cursor-pointer hover:text-texto" onClick={() => toggleSort("weightKg")}>
                      <div className="flex items-center justify-end gap-1.5">
                        <span>Volume (t)</span>
                        <ArrowUpDown className="w-3 h-3 text-madeira-clara" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 text-right cursor-pointer hover:text-texto" onClick={() => toggleSort("unitPrice")}>
                      <div className="flex items-center justify-end gap-1.5">
                        <span>Valor Total</span>
                        <ArrowUpDown className="w-3 h-3 text-madeira-clara" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 cursor-pointer hover:text-texto" onClick={() => toggleSort("deliveryDeadline")}>
                      <div className="flex items-center gap-1.5">
                        <span>Prazo de Entrega</span>
                        <ArrowUpDown className="w-3 h-3 text-madeira-clara" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 cursor-pointer hover:text-texto" onClick={() => toggleSort("status")}>
                      <div className="flex items-center gap-1.5">
                        <span>Status</span>
                        <ArrowUpDown className="w-3 h-3 text-madeira-clara" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-madeira/30 text-xs text-texto">
                  {paginatedOrders.map((order) => {
                    const statusStyle = ORDER_STATUS_COLORS[order.status as OrderStatus];
                    const totalValue = (order.weightKg / 1000) * order.unitPrice;
                    const deadlinePassed =
                      new Date(order.deliveryDeadline) < new Date() &&
                      !["delivered", "cancelled"].includes(order.status);

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-superficie-elevada/40 transition-colors group"
                      >
                        {/* Código */}
                        <td className="py-3.5 px-4 font-mono font-bold text-texto text-xs">
                          {order.code}
                        </td>

                        {/* Cliente */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-texto">{order.clientName}</span>
                            {order.clientContact && (
                              <span className="text-[11px] text-texto-secundario flex items-center gap-1 mt-0.5">
                                <Phone className="w-3 h-3 text-texto-secundario" />
                                {order.clientContact}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Produto */}
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-superficie-elevada border border-madeira/40 text-[11px] font-medium text-texto">
                            <Package className="w-3.5 h-3.5 text-ambar" />
                            {order.productType}
                          </span>
                        </td>

                        {/* Volume */}
                        <td className="py-3.5 px-4 text-right font-semibold">
                          {(order.weightKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })}{" "}
                          <span className="text-texto-secundario text-[10px]">t</span>
                        </td>

                        {/* Valor Total */}
                        <td className="py-3.5 px-4 text-right font-bold text-ambar">
                          R$ {totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
                        </td>

                        {/* Prazo */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-texto-secundario shrink-0" />
                            <span className={cn("font-medium", deadlinePassed ? "text-red-400 font-bold" : "text-texto")}>
                              {new Date(order.deliveryDeadline).toLocaleDateString("pt-BR", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                            {deadlinePassed && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-500/10 text-red-400">
                                Vencido
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border",
                              statusStyle.bg,
                              statusStyle.text,
                              "border-current/20"
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot)} />
                            {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                          </span>
                        </td>

                        {/* Ações */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrderForStatus(order);
                              setNewStatus(order.status as OrderStatus);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-superficie-elevada border border-madeira/50 hover:border-brasa hover:text-brasa text-[11px] font-semibold transition-all cursor-pointer"
                            title="Alterar status operacional do pedido"
                          >
                            Status
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            <ServerPagination
              currentPage={currentPage}
              totalPages={Math.ceil(sortedOrders.length / pageSize) || 1}
              totalItems={sortedOrders.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(ps) => {
                setPageSize(ps);
                setCurrentPage(1);
              }}
              pageSizeOptions={[10, 25, 50]}
            />
          </div>
        ) : (
          /* Visualização em Cards (Grade visual) */
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedOrders.map((order, i) => {
                const statusStyle = ORDER_STATUS_COLORS[order.status as OrderStatus];
                const totalValue = (order.weightKg / 1000) * order.unitPrice;
                const deadlinePassed =
                  new Date(order.deliveryDeadline) < new Date() &&
                  !["delivered", "cancelled"].includes(order.status);

                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.03 }}
                    className="flex flex-col justify-between bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/40 transition-all gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 shrink-0">
                            <ClipboardList className="w-4 h-4 text-brasa" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-bold text-texto truncate">{order.code}</h3>
                            <p className="text-[11px] text-texto-secundario truncate">{order.clientName}</p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap",
                            statusStyle.bg,
                            statusStyle.text,
                            "border-current/20"
                          )}
                        >
                          <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusStyle.dot)} />
                          {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs py-2.5 border-y border-madeira/30 my-2">
                        <div className="min-w-0">
                          <span className="text-[10px] text-texto-secundario uppercase tracking-wider block">Produto</span>
                          <span className="font-semibold text-texto block truncate" title={order.productType}>
                            {order.productType}
                          </span>
                        </div>
                        <div className="min-w-0 sm:text-right">
                          <span className="text-[10px] text-texto-secundario uppercase tracking-wider block">Volume</span>
                          <span className="font-bold text-texto block">
                            {(order.weightKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs mt-2">
                        <span className="text-texto-secundario text-[11px] flex items-center gap-1 min-w-0 truncate">
                          <Calendar className="w-3 h-3 shrink-0" />
                          {order.deliveryDeadline && !isNaN(new Date(order.deliveryDeadline).getTime())
                            ? new Date(order.deliveryDeadline).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
                            : "Sem prazo"}
                        </span>
                        <span className="font-bold text-ambar shrink-0">
                          R$ {totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-madeira/30 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderForStatus(order);
                          setNewStatus(order.status as OrderStatus);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-texto transition-all cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-brasa" />
                        Atualizar Status
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Paginação */}
            <ServerPagination
              currentPage={currentPage}
              totalPages={Math.ceil(sortedOrders.length / pageSize) || 1}
              totalItems={sortedOrders.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(ps) => {
                setPageSize(ps);
                setCurrentPage(1);
              }}
              pageSizeOptions={[9, 18, 36]}
            />
          </div>
        )
      ) : (
        <EmptyState
          title="Nenhuma encomenda encontrada"
          description="Ajuste os filtros de busca ou cadastre um novo pedido."
          actionLabel="Limpar filtros"
          onAction={() => {
            setSearch("");
            setStatusFilter("all");
          }}
        />
      )}

      {/* Modal de Atualização Rápida de Status (100% Funcional) */}
      <AnimatePresence>
        {selectedOrderForStatus && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrderForStatus(null)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md bg-superficie rounded-3xl shadow-2xl border border-madeira p-6 sm:p-8 flex flex-col gap-6"
            >
              <div>
                <h2 className="text-lg font-bold text-texto">
                  Atualizar Status — {selectedOrderForStatus.code}
                </h2>
                <p className="text-xs text-texto-secundario mt-1">
                  Cliente: <strong>{selectedOrderForStatus.clientName}</strong> ({selectedOrderForStatus.productType})
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
                  Novo Status da Encomenda
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      "pending",
                      "approved",
                      "producing",
                      "ready",
                      "shipping",
                      "delivered",
                      "cancelled",
                    ] as OrderStatus[]
                  ).map((st) => {
                    const isSelected = newStatus === st;
                    const style = ORDER_STATUS_COLORS[st];
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setNewStatus(st)}
                        className={cn(
                          "flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer",
                          isSelected
                            ? cn("border-brasa bg-brasa/15 text-texto font-bold shadow-sm")
                            : "border-madeira/40 bg-superficie-elevada/60 text-texto-secundario hover:text-texto hover:border-madeira"
                        )}
                      >
                        <span className={cn("h-2 w-2 rounded-full", style.dot)} />
                        {ORDER_STATUS_LABELS[st]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForStatus(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-superficie-elevada border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleUpdateStatusSubmit}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
