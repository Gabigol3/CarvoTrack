"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import {
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Search,
  Layers,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  DollarSign,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";

interface StockProduct {
  id: string;
  name: string;
  category: "granel" | "ensacado" | "subproduto";
  currentStockKg: number;
  minStockKg: number;
  maxCapacityKg: number;
  location: string;
  averageUnitPrice: number;
  moisturePercentage: number;
  lastUpdated: string;
}

interface StockMovement {
  id: string;
  type: "in" | "out";
  product: string;
  amountKg: number;
  origin: string;
  operator: string;
  date: string;
}

const INITIAL_PRODUCTS: StockProduct[] = [
  {
    id: "prod-1",
    name: "Carvão Vegetal Granel (Alto Rendimento)",
    category: "granel",
    currentStockKg: 85000,
    minStockKg: 20000,
    maxCapacityKg: 120000,
    location: "Silo Principal A1",
    averageUnitPrice: 880,
    moisturePercentage: 4.2,
    lastUpdated: "Hoje, 09:30",
  },
  {
    id: "prod-2",
    name: "Carvão Premium Selecionado (Sacos 20kg)",
    category: "ensacado",
    currentStockKg: 32000,
    minStockKg: 10000,
    maxCapacityKg: 50000,
    location: "Galpão de Expedição B",
    averageUnitPrice: 1250,
    moisturePercentage: 3.8,
    lastUpdated: "Ontem, 16:45",
  },
  {
    id: "prod-3",
    name: "Finos de Carvão (Subproduto Briquetagem)",
    category: "subproduto",
    currentStockKg: 18500,
    minStockKg: 5000,
    maxCapacityKg: 40000,
    location: "Pátio Coberto C3",
    averageUnitPrice: 320,
    moisturePercentage: 6.1,
    lastUpdated: "Hoje, 08:10",
  },
];

const INITIAL_MOVEMENTS: StockMovement[] = [
  {
    id: "mov-1",
    type: "in",
    product: "Carvão Vegetal Granel (Alto Rendimento)",
    amountKg: 15400,
    origin: "Forno F-02 (Lote LOT-2025-081)",
    operator: "Carlos Silva",
    date: "Hoje, 09:30",
  },
  {
    id: "mov-2",
    type: "out",
    product: "Carvão Premium Selecionado (Sacos 20kg)",
    amountKg: 8000,
    origin: "Expedição / Caminhão Rodoviário",
    operator: "Mariana Souza",
    date: "Ontem, 16:45",
  },
  {
    id: "mov-3",
    type: "in",
    product: "Finos de Carvão (Subproduto Briquetagem)",
    amountKg: 3200,
    origin: "Classificador Peneira 01",
    operator: "Roberto Alves",
    date: "Hoje, 08:10",
  },
];

export default function EstoquesPage() {
  const [products, setProducts] = useState<StockProduct[]>(() => {
    if (typeof window === "undefined") return INITIAL_PRODUCTS;
    try {
      const storedProds = localStorage.getItem("carvotrack_stock_products");
      return storedProds ? JSON.parse(storedProds) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [movements, setMovements] = useState<StockMovement[]>(() => {
    if (typeof window === "undefined") return INITIAL_MOVEMENTS;
    try {
      const storedMovs = localStorage.getItem("carvotrack_stock_movements");
      return storedMovs ? JSON.parse(storedMovs) : INITIAL_MOVEMENTS;
    } catch {
      return INITIAL_MOVEMENTS;
    }
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductDetails, setSelectedProductDetails] = useState<StockProduct | null>(null);

  // New Movement Form
  const [movType, setMovType] = useState<"in" | "out">("in");
  const [movProductId, setMovProductId] = useState("");
  const [movAmountKg, setMovAmountKg] = useState("");
  const [movOrigin, setMovOrigin] = useState("");
  const [movOperator, setMovOperator] = useState("Operador Atual");

  const totalStockKg = products.reduce((acc, p) => acc + p.currentStockKg, 0);
  const totalCapacityKg = products.reduce((acc, p) => acc + p.maxCapacityKg, 0) || 1;
  const totalValue = products.reduce((acc, p) => acc + (p.currentStockKg / 1000) * p.averageUnitPrice, 0);
  const totalOccupancy = Math.min(100, Math.round((totalStockKg / totalCapacityKg) * 100));

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === (movProductId || products[0]?.id));
    if (!prod) {
      showToast("Selecione um produto.", "warning");
      return;
    }

    const amount = Number(movAmountKg);
    if (!amount || amount <= 0) {
      showToast("Informe uma quantidade válida em kg.", "warning");
      return;
    }

    if (movType === "out" && amount > prod.currentStockKg) {
      showToast("Quantidade de saída maior que o saldo em estoque!", "error");
      return;
    }

    const newStock = movType === "in" ? prod.currentStockKg + amount : prod.currentStockKg - amount;
    const nowStr = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const todayStr = `Hoje, ${nowStr}`;

    const updatedProducts = products.map((p) =>
      p.id === prod.id ? { ...p, currentStockKg: newStock, lastUpdated: todayStr } : p
    );

    const newMovement: StockMovement = {
      id: `mov_${Date.now()}`,
      type: movType,
      product: prod.name,
      amountKg: amount,
      origin: movOrigin.trim() || (movType === "in" ? "Produção Interna" : "Expedição"),
      operator: movOperator.trim() || "Operador",
      date: todayStr,
    };

    const updatedMovements = [newMovement, ...movements];

    setProducts(updatedProducts);
    setMovements(updatedMovements);

    try {
      localStorage.setItem("carvotrack_stock_products", JSON.stringify(updatedProducts));
      localStorage.setItem("carvotrack_stock_movements", JSON.stringify(updatedMovements));
    } catch {
      // ignore
    }

    setIsModalOpen(false);
    setMovAmountKg("");
    setMovOrigin("");
    showToast(`Movimentação de ${movType === "in" ? "entrada" : "saída"} registrada!`, "success");
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Gestão de Estoques & Pátio"
          description="Inventário em tempo real de carvão vegetal, ensacados e subprodutos nos silos e galpões."
        />
        <button
          onClick={() => {
            if (products.length > 0) setMovProductId(products[0].id);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-fundo font-bold text-sm shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Registrar Movimentação
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Volume Total</span>
            <Boxes className="w-5 h-5 text-brasa" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">
              {(totalStockKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })}
            </span>
            <span className="text-lg font-bold text-brasa">toneladas</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Distribuído em silos e galpões</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Ocupação de Pátio</span>
            <Layers className="w-5 h-5 text-ambar" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">{totalOccupancy}%</span>
            <span className="text-xs text-verde-ambiental font-semibold">Capacidade estável</span>
          </div>
          <div className="w-full bg-superficie-elevada h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-ambar h-full rounded-full transition-all"
              style={{ width: `${totalOccupancy}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Valor em Pátio</span>
            <DollarSign className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">
              R$ {Math.round(totalValue).toLocaleString("pt-BR")}
            </span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Baseado no preço médio contratual</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Conformidade Técnica</span>
            <CheckCircle2 className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-verde-ambiental">100%</span>
            <span className="text-xs text-texto-secundario">Umidade &lt; 8%</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Todos os lotes dentro das normas</span>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "Todos os Produtos" },
            { id: "granel", label: "A Granel" },
            { id: "ensacado", label: "Ensacados" },
            { id: "subproduto", label: "Subprodutos & Finos" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                selectedCategory === cat.id
                  ? "bg-brasa text-fundo font-bold shadow-sm"
                  : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-texto-secundario" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por produto ou localização..."
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const occupancy = Math.round((product.currentStockKg / product.maxCapacityKg) * 100);
            const isLow = product.currentStockKg <= product.minStockKg;

            return (
              <div
                key={product.id}
                className="flex flex-col justify-between p-5 rounded-2xl bg-superficie border border-madeira/50 hover:border-madeira-clara transition-all group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex flex-col">
                      <span className="text-xs uppercase font-bold text-ambar tracking-wider">
                        {product.category}
                      </span>
                      <h3 className="text-base font-bold text-texto group-hover:text-brasa transition-colors mt-0.5">
                        {product.name}
                      </h3>
                    </div>
                    {isLow && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-[10px] font-bold text-red-400">
                        <AlertTriangle className="w-3 h-3" /> Estoque Baixo
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-3xl font-black text-texto">
                      {(product.currentStockKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })}
                    </span>
                    <span className="text-sm font-semibold text-texto-secundario">toneladas</span>
                  </div>

                  {/* Info Bar */}
                  <div className="space-y-2 mb-4 text-xs text-texto-secundario bg-superficie-elevada/60 p-3 rounded-xl border border-madeira/30">
                    <div className="flex justify-between">
                      <span>Localização:</span>
                      <span className="font-semibold text-texto">{product.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Umidade Média:</span>
                      <span className="font-semibold text-verde-ambiental">{product.moisturePercentage}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Preço Médio / Ton:</span>
                      <span className="font-semibold text-texto">R$ {product.averageUnitPrice}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-semibold text-texto-secundario">
                      <span>Capacidade do Silo</span>
                      <span>{occupancy}%</span>
                    </div>
                    <div className="w-full bg-fundo h-2 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          occupancy > 85 ? "bg-amber-500" : "bg-brasa"
                        )}
                        style={{ width: `${occupancy}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-madeira/30 flex items-center justify-between text-[11px] text-texto-secundario">
                  <span>Atualizado: {product.lastUpdated}</span>
                  <button
                    onClick={() => setSelectedProductDetails(product)}
                    className="text-brasa font-bold hover:underline cursor-pointer"
                  >
                    Detalhes &rarr;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Nenhum produto em estoque"
          description="Ajuste os filtros ou registre a primeira movimentação."
          actionLabel="Limpar filtros"
          onAction={() => {
            setSearch("");
            setSelectedCategory("all");
          }}
        />
      )}

      {/* Movements Table */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <h3 className="text-sm font-bold text-texto uppercase tracking-wider mb-4">
          Últimas Movimentações de Estoque
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Tipo</th>
                <th className="pb-3">Produto</th>
                <th className="pb-3">Quantidade</th>
                <th className="pb-3">Origem / Destino</th>
                <th className="pb-3">Responsável</th>
                <th className="pb-3 text-right">Data & Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {movements.map((mov) => (
                <tr key={mov.id} className="hover:bg-superficie-elevada/40 transition-colors">
                  <td className="py-3.5">
                    {mov.type === "in" ? (
                      <span className="inline-flex items-center gap-1 text-verde-ambiental font-bold bg-verde-ambiental/10 px-2 py-0.5 rounded-md border border-verde-ambiental/20">
                        <ArrowDownRight className="w-3.5 h-3.5" /> Entrada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                        <ArrowUpRight className="w-3.5 h-3.5" /> Saída
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 font-semibold text-texto">{mov.product}</td>
                  <td className="py-3.5 font-bold text-texto">
                    {(mov.amountKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t
                  </td>
                  <td className="py-3.5 text-texto-secundario">{mov.origin}</td>
                  <td className="py-3.5 text-texto-secundario">{mov.operator}</td>
                  <td className="py-3.5 text-right text-texto-secundario">{mov.date}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-texto-secundario">
                    Nenhuma movimentação recente registrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Movement Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-superficie border border-madeira/50 rounded-2xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <h3 className="font-bold text-texto text-base">Registrar Movimentação de Estoque</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateMovement} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMovType("in")}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5",
                      movType === "in"
                        ? "bg-verde-ambiental/20 text-verde-ambiental border-verde-ambiental/40"
                        : "bg-superficie-elevada text-texto-secundario border-madeira/40"
                    )}
                  >
                    <ArrowDownRight className="w-4 h-4" /> Entrada (Produção / Compra)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMovType("out")}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5",
                      movType === "out"
                        ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                        : "bg-superficie-elevada text-texto-secundario border-madeira/40"
                    )}
                  >
                    <ArrowUpRight className="w-4 h-4" /> Saída (Venda / Expedição)
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Produto</label>
                  <select
                    value={movProductId}
                    onChange={(e) => setMovProductId(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Atual: {(p.currentStockKg / 1000).toFixed(1)}t)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Quantidade (kg)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={movAmountKg}
                      onChange={(e) => setMovAmountKg(e.target.value)}
                      placeholder="Ex: 5000"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Responsável</label>
                    <input
                      type="text"
                      value={movOperator}
                      onChange={(e) => setMovOperator(e.target.value)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Origem / Destino</label>
                  <input
                    type="text"
                    value={movOrigin}
                    onChange={(e) => setMovOrigin(e.target.value)}
                    placeholder={movType === "in" ? "Ex: Forno F-01 / Lote LOT-2025" : "Ex: Siderúrgica Gerdau - NF 9182"}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brasa text-fundo font-bold rounded-xl text-xs hover:bg-brasa/90 shadow-md shadow-brasa/20 cursor-pointer"
                  >
                    Salvar Movimentação
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Details Modal */}
      <AnimatePresence>
        {selectedProductDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-superficie border border-madeira/50 rounded-2xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                    {selectedProductDetails.category}
                  </span>
                  <h3 className="font-bold text-texto text-base">{selectedProductDetails.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedProductDetails(null)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs text-texto-secundario">
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Estoque Atual:</span>
                  <span className="font-bold text-texto">
                    {(selectedProductDetails.currentStockKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} toneladas ({selectedProductDetails.currentStockKg.toLocaleString("pt-BR")} kg)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Capacidade Máxima do Silo:</span>
                  <span className="font-semibold text-texto">
                    {(selectedProductDetails.maxCapacityKg / 1000).toFixed(0)} toneladas
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Estoque Mínimo de Segurança:</span>
                  <span className="font-semibold text-texto">
                    {(selectedProductDetails.minStockKg / 1000).toFixed(0)} toneladas
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Localização Física:</span>
                  <span className="font-semibold text-texto">{selectedProductDetails.location}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Teor de Umidade:</span>
                  <span className="font-semibold text-verde-ambiental">{selectedProductDetails.moisturePercentage}%</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Valor Médio de Venda:</span>
                  <span className="font-semibold text-texto">R$ {selectedProductDetails.averageUnitPrice}/t</span>
                </div>
              </div>

              <div className="pt-3 border-t border-madeira/30 flex justify-end">
                <button
                  onClick={() => setSelectedProductDetails(null)}
                  className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto hover:bg-madeira/20"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
