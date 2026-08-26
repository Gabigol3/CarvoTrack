"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from "@/types/order";
import type { OrderStatus } from "@/types/order";
import { cn } from "@/lib/utils";
import { ClipboardList, Plus, Search, Package, Calendar, User } from "lucide-react";
import Link from "next/link";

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

export default function EncomendasPage() {
  const { orders } = useData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        !search.trim() ||
        o.code.toLowerCase().includes(search.toLowerCase()) ||
        o.clientName.toLowerCase().includes(search.toLowerCase()) ||
        o.productType.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return counts;
  }, [orders]);

  const pendingValue = orders
    .filter((o) => ["pending", "approved", "producing", "ready"].includes(o.status))
    .reduce((acc, o) => acc + (o.weightKg / 1000) * o.unitPrice, 0);

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="Encomendas"
          description={`${orders.length} pedidos registrados — R$ ${pendingValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })} em carteira`}
        />
        <Link
          href="/encomendas/novo"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-white text-sm font-semibold hover:bg-brasa/90 transition-all shadow-lg shadow-brasa/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Pedido
        </Link>
      </div>

      {/* Status pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {STATUS_FILTERS.map((sf) => {
          const isActive = statusFilter === sf.value;
          const count = sf.value === "all" ? orders.length : (statusCounts[sf.value] || 0);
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
          placeholder="Buscar por código, cliente ou produto..."
          className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
        />
      </div>

      {/* Orders list */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-3">
          {filtered.map((order, i) => {
            const statusStyle = ORDER_STATUS_COLORS[order.status as OrderStatus];
            const totalValue = (order.weightKg / 1000) * order.unitPrice;
            const deadlinePassed = new Date(order.deliveryDeadline) < new Date() && !["delivered", "cancelled"].includes(order.status);

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="flex flex-col sm:flex-row sm:items-center gap-4 bg-superficie rounded-2xl border border-madeira/50 p-5 hover:border-madeira-clara hover:bg-superficie-elevada/50 transition-all"
              >
                {/* Left */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-superficie-elevada border border-madeira/50 shrink-0">
                    <ClipboardList className="w-5 h-5 text-texto-secundario" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-texto">{order.code}</h3>
                      <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold", statusStyle.bg, statusStyle.text)}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot)} />
                        {ORDER_STATUS_LABELS[order.status as OrderStatus]}
                      </span>
                      {deadlinePassed && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/10 text-red-400">
                          Prazo vencido
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-xs text-texto-secundario flex items-center gap-1">
                        <User className="w-3 h-3" /> {order.clientName}
                      </span>
                      <span className="text-xs text-texto-secundario flex items-center gap-1">
                        <Package className="w-3 h-3" /> {order.productType}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-6 shrink-0 sm:text-right">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">Volume</p>
                    <p className="text-sm font-bold text-texto">{(order.weightKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">Valor</p>
                    <p className="text-sm font-bold text-ambar">R$ {totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Prazo
                    </p>
                    <p className={cn("text-sm font-bold", deadlinePassed ? "text-red-400" : "text-texto")}>
                      {new Date(order.deliveryDeadline).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhuma encomenda encontrada"
          description="Ajuste os filtros ou cadastre um novo pedido."
          actionLabel="Limpar filtros"
          onAction={() => { setSearch(""); setStatusFilter("all"); }}
        />
      )}
    </motion.div>
  );
}
