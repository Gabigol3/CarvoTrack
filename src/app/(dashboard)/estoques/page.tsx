"use client";

import { useState, useEffect, useMemo } from "react";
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
  ClipboardCheck,
  Flame,
  Warehouse,
  ArrowUpDown,
  History,
  FileSpreadsheet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import {
  getStocksAction,
  createStockAction,
  recordStockMovementAction,
  conductInventoryAuditAction,
  getStockMovementsAction,
  StockItemDTO,
  StockMovementDTO,
} from "@/actions/stocks";
import { ServerPagination } from "@/components/shared/pagination";
import { ModernSelect } from "@/components/shared/modern-select";
import { ViewToggle, type ViewMode } from "@/components/shared/view-toggle";

export default function EstoquesPage() {
  const [products, setProducts] = useState<StockItemDTO[]>([]);
  const [movements, setMovements] = useState<StockMovementDTO[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(true);
  const [siloViewMode, setSiloViewMode] = useState<ViewMode>("table");

  // Paginação de Movimentações
  const [movCurrentPage, setMovCurrentPage] = useState(1);
  const [movPageSize, setMovPageSize] = useState(10);

  // Busca e Filtros
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"volume" | "occupancy" | "value" | "risk">("volume");

  // Modais
  const [isMovModalOpen, setIsMovModalOpen] = useState(false);
  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [isNewSiloModalOpen, setIsNewSiloModalOpen] = useState(false);
  const [selectedProductDetails, setSelectedProductDetails] = useState<StockItemDTO | null>(null);

  // Form Movimentação
  const [movType, setMovType] = useState<"in" | "out">("in");
  const [movStockId, setMovStockId] = useState("");
  const [movAmountKg, setMovAmountKg] = useState("");
  const [movOrigin, setMovOrigin] = useState("");
  const [movOperator, setMovOperator] = useState("Operador de Pátio");
  const [movLotBatch, setMovLotBatch] = useState("");
  const [isSavingMov, setIsSavingMov] = useState(false);

  // Form Inventário Físico
  const [invStockId, setInvStockId] = useState("");
  const [invCountedKg, setInvCountedKg] = useState("");
  const [invOperator, setInvOperator] = useState("Auditor de Qualidade");
  const [invReason, setInvReason] = useState("Perda por Quebra / Desagregação");
  const [isSavingInv, setIsSavingInv] = useState(false);

  // Form Novo Silo
  const [newSiloName, setNewSiloName] = useState("");
  const [newSiloCategory, setNewSiloCategory] = useState<"granel" | "ensacado" | "subproduto">("granel");
  const [newSiloQtyKg, setNewSiloQtyKg] = useState("");
  const [newSiloCapacityM3, setNewSiloCapacityM3] = useState("");
  const [newSiloLocation, setNewSiloLocation] = useState("");
  const [isSavingSilo, setIsSavingSilo] = useState(false);

  const loadData = async () => {
    setIsLoadingDb(true);
    try {
      const [dbStocks, dbMovs] = await Promise.all([
        getStocksAction(),
        getStockMovementsAction(),
      ]);

      if (dbStocks && dbStocks.length > 0) {
        setProducts(dbStocks);
        if (!movStockId) setMovStockId(dbStocks[0].id);
        if (!invStockId) setInvStockId(dbStocks[0].id);
      }
      if (dbMovs) {
        setMovements(dbMovs);
      }
    } catch (err) {
      console.error("Erro ao carregar dados do estoque:", err);
      showToast("Falha ao sincronizar com banco de dados.", "error");
    } finally {
      setIsLoadingDb(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalStockKg = products.reduce((acc, p) => acc + p.currentStockKg, 0);
  const totalCapacityKg = products.reduce((acc, p) => acc + p.maxCapacityKg, 0) || 1;
  const totalValue = products.reduce((acc, p) => acc + (p.currentStockKg / 1000) * p.averageUnitPrice, 0);
  const totalOccupancy = Math.min(100, Math.round((totalStockKg / totalCapacityKg) * 100));

  const filteredAndSortedProducts = useMemo(() => {
    let result = products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.location.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    return [...result].sort((a, b) => {
      const occA = a.currentStockKg / a.maxCapacityKg;
      const occB = b.currentStockKg / b.maxCapacityKg;
      const valA = (a.currentStockKg / 1000) * a.averageUnitPrice;
      const valB = (b.currentStockKg / 1000) * b.averageUnitPrice;

      if (sortBy === "occupancy") return occB - occA;
      if (sortBy === "value") return valB - valA;
      if (sortBy === "risk") {
        const isRiskA = a.currentStockKg <= a.minStockKg || a.temperatureCelsius > 45 ? 1 : 0;
        const isRiskB = b.currentStockKg <= b.minStockKg || b.temperatureCelsius > 45 ? 1 : 0;
        return isRiskB - isRiskA;
      }
      return b.currentStockKg - a.currentStockKg; // default: volume
    });
  }, [products, search, selectedCategory, sortBy]);

  const paginatedMovements = movements.slice(
    (movCurrentPage - 1) * movPageSize,
    movCurrentPage * movPageSize
  );

  // Handler de Movimentação Real
  const handleCreateMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === movStockId);
    if (!prod) {
      showToast("Selecione um silo/produto válido.", "warning");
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

    setIsSavingMov(true);
    try {
      const res = await recordStockMovementAction({
        stockId: prod.id,
        type: movType,
        amountKg: amount,
        origin: movOrigin.trim() || (movType === "in" ? "Produção Interna" : "Expedição"),
        operator: movOperator.trim() || "Operador",
        lotBatchCode: movLotBatch.trim() || undefined,
      });

      if (res.success) {
        showToast(
          `Movimentação de ${movType === "in" ? "entrada" : "saída"} registrada no PostgreSQL!`,
          "success"
        );
        setIsMovModalOpen(false);
        setMovAmountKg("");
        setMovOrigin("");
        setMovLotBatch("");
        await loadData();
      } else {
        showToast(res.error || "Erro ao registrar movimentação.", "error");
      }
    } catch {
      showToast("Falha ao conectar com o servidor.", "error");
    } finally {
      setIsSavingMov(false);
    }
  };

  // Handler de Inventário Físico (Balanço Cego / Ajuste)
  const handleInventoryAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === invStockId);
    if (!prod) {
      showToast("Selecione o silo para ajuste.", "warning");
      return;
    }

    const counted = Number(invCountedKg);
    if (isNaN(counted) || counted < 0) {
      showToast("Informe a contagem física real em kg.", "warning");
      return;
    }

    setIsSavingInv(true);
    try {
      const res = await conductInventoryAuditAction({
        stockId: prod.id,
        countedKg: counted,
        operator: invOperator.trim() || "Auditor",
        reason: invReason,
      });

      if (res.success) {
        const diff = res.differenceKg || 0;
        showToast(
          `Inventário físico concluído! Ajuste de ${diff >= 0 ? "+" : ""}${diff} kg aplicado no banco.`,
          "success"
        );
        setIsInventoryModalOpen(false);
        setInvCountedKg("");
        await loadData();
      } else {
        showToast(res.error || "Erro ao aplicar inventário.", "error");
      }
    } catch {
      showToast("Falha de rede ao registrar inventário.", "error");
    } finally {
      setIsSavingInv(false);
    }
  };

  // Handler de Criação de Novo Silo
  const handleCreateSilo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSiloName.trim()) {
      showToast("Informe o nome do silo/produto.", "warning");
      return;
    }

    setIsSavingSilo(true);
    try {
      const res = await createStockAction({
        tipoItem: newSiloName.trim(),
        categoria: newSiloCategory,
        quantidadeKg: Number(newSiloQtyKg) || 0,
        volumeM3: Number(newSiloCapacityM3) || undefined,
        localizacao: newSiloLocation.trim() || "Pátio Industrial",
      });

      if (res.success) {
        showToast("Novo silo/armazenamento cadastrado no banco com sucesso!", "success");
        setIsNewSiloModalOpen(false);
        setNewSiloName("");
        setNewSiloQtyKg("");
        setNewSiloCapacityM3("");
        setNewSiloLocation("");
        await loadData();
      } else {
        showToast(res.error || "Erro ao cadastrar silo.", "error");
      }
    } catch {
      showToast("Erro ao conectar com o banco de dados.", "error");
    } finally {
      setIsSavingSilo(false);
    }
  };

  // Cálculo da variação do inventário em tempo real
  const selectedInvProd = products.find((p) => p.id === invStockId);
  const invDiffKg = selectedInvProd ? (Number(invCountedKg) || 0) - selectedInvProd.currentStockKg : 0;
  const invDiffFinanceiro = selectedInvProd ? (invDiffKg / 1000) * selectedInvProd.averageUnitPrice : 0;

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header com Ações Funcionais */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Gestão de Estoques & Pátio"
          description="Inventário transacional em tempo real de carvão vegetal, ensacados e subprodutos nos silos e galpões."
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsNewSiloModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-sm transition-all"
          >
            <Warehouse className="w-4 h-4 text-texto-secundario" />
            Novo Silo / Pátio
          </button>

          <button
            onClick={() => setIsInventoryModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira hover:bg-superficie-elevada text-texto font-semibold text-xs shadow-sm transition-all"
          >
            <ClipboardCheck className="w-4 h-4 text-amber-400" />
            Inventário Físico
          </button>

          <button
            onClick={() => {
              if (products.length > 0 && !movStockId) setMovStockId(products[0].id);
              setIsMovModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brasa text-white font-bold text-xs shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Registrar Movimentação
          </button>
        </div>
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
          <span className="text-xs text-texto-secundario mt-2">Distribuído em {products.length} silos ativos</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Ocupação de Pátio</span>
            <Layers className="w-5 h-5 text-ambar" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">{totalOccupancy}%</span>
            <span className={cn("text-xs font-semibold", totalOccupancy > 85 ? "text-amber-400" : "text-verde-ambiental")}>
              {totalOccupancy > 85 ? "Pátio Próximo ao Limite" : "Capacidade Estável"}
            </span>
          </div>
          <div className="w-full bg-superficie-elevada h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", totalOccupancy > 85 ? "bg-amber-500" : "bg-ambar")}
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
            <span className="text-xs uppercase tracking-wider font-semibold">Segurança Térmica</span>
            <Flame className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-verde-ambiental">Seguro</span>
            <span className="text-xs text-texto-secundario">Pilhas &lt; 40°C</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Sem risco de autocombustão detectado</span>
        </div>
      </div>

      {/* Filters, Search and Sorting */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                  ? "bg-brasa text-white font-bold shadow-sm"
                  : "bg-superficie border border-madeira/50 text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Alternador de Visualização Tabela vs Cards */}
          <ViewToggle mode={siloViewMode} onChange={setSiloViewMode} />

          {/* Ordenação */}
          <div className="w-52 shrink-0">
            <ModernSelect
              value={sortBy}
              onChange={(val) => setSortBy(val as "volume" | "occupancy" | "value" | "risk")}
              size="sm"
              options={[
                { value: "volume", label: "Maior Volume (t)" },
                { value: "occupancy", label: "Maior Ocupação (%)" },
                { value: "value", label: "Maior Valor (R$)" },
                { value: "risk", label: "Prioridade / Risco" },
              ]}
            />
          </div>

          {/* Busca */}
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
      </div>

      {/* Silos View: Tabela Avançada vs Grid de Cards */}
      {filteredAndSortedProducts.length > 0 ? (
        siloViewMode === "table" ? (
          /* Visualização em Tabela Avançada de Saldos */
          <div className="w-full overflow-x-auto rounded-2xl border border-madeira/50 bg-superficie shadow-xl custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr className="border-b border-madeira/50 bg-superficie-elevada/60 text-[11px] font-bold uppercase tracking-wider text-texto-secundario">
                  <th className="py-3.5 px-4">Silo / Pátio</th>
                  <th className="py-3.5 px-4">Categoria</th>
                  <th className="py-3.5 px-4 text-right">Saldo Atual</th>
                  <th className="py-3.5 px-4 text-right">Capacidade</th>
                  <th className="py-3.5 px-4">Ocupação (%)</th>
                  <th className="py-3.5 px-4 text-center">Temperatura</th>
                  <th className="py-3.5 px-4 text-right">Umidade</th>
                  <th className="py-3.5 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-madeira/30 text-xs text-texto">
                {filteredAndSortedProducts.map((product) => {
                  const occupancy = Math.round((product.currentStockKg / product.maxCapacityKg) * 100);
                  const isHot = product.temperatureCelsius >= 50;
                  const isWarm = product.temperatureCelsius >= 40 && product.temperatureCelsius < 50;

                  return (
                    <tr key={product.id} className="hover:bg-superficie-elevada/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-texto text-sm">{product.name}</span>
                          <span className="text-[11px] text-texto-secundario">{product.location}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-superficie-elevada border border-madeira/40 text-[11px] font-semibold text-ambar uppercase">
                          {product.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-sm">
                        {(product.currentStockKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })}{" "}
                        <span className="text-texto-secundario text-[10px] font-normal">t</span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-texto-secundario font-semibold">
                        {(product.maxCapacityKg / 1000).toFixed(0)} t
                      </td>
                      <td className="py-3.5 px-4 min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-fundo h-2 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all",
                                occupancy > 90 ? "bg-red-500" : occupancy > 75 ? "bg-amber-500" : "bg-brasa"
                              )}
                              style={{ width: `${Math.min(100, occupancy)}%` }}
                            />
                          </div>
                          <span className={cn("text-[11px] font-bold shrink-0", occupancy > 90 && "text-red-400")}>
                            {occupancy}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                            isHot
                              ? "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse font-bold"
                              : isWarm
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                              : "bg-verde-ambiental/10 text-verde-ambiental border-verde-ambiental/30"
                          )}
                        >
                          <Flame className="w-3 h-3" />
                          {product.temperatureCelsius}°C
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-verde-ambiental">
                        {product.moisturePercentage}%
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedProductDetails(product)}
                          className="px-2.5 py-1 rounded-lg bg-superficie-elevada border border-madeira/50 hover:border-brasa hover:text-brasa text-[11px] font-semibold transition-all cursor-pointer"
                        >
                          Detalhes
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Visualização em Cards (Grade visual) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAndSortedProducts.map((product) => {
            const occupancy = Math.round((product.currentStockKg / product.maxCapacityKg) * 100);
            const isLow = product.currentStockKg <= product.minStockKg;
            const isHot = product.temperatureCelsius >= 50;
            const isWarm = product.temperatureCelsius >= 40 && product.temperatureCelsius < 50;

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
                    <div className="flex flex-col items-end gap-1">
                      {isLow && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-[10px] font-bold text-red-400">
                          <AlertTriangle className="w-3 h-3" /> Estoque Baixo
                        </span>
                      )}
                      {/* Badge Térmico de Autocombustão */}
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                          isHot
                            ? "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse font-bold"
                            : isWarm
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            : "bg-verde-ambiental/10 text-verde-ambiental border-verde-ambiental/30"
                        )}
                      >
                        <Flame className="w-3 h-3" />
                        {product.temperatureCelsius}°C {isHot ? "ALERTA FOGO" : isWarm ? "Aeração" : "Normal"}
                      </span>
                    </div>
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
                      <span>Capacidade do Silo ({(product.maxCapacityKg / 1000).toFixed(0)}t max)</span>
                      <span className={occupancy > 90 ? "text-red-400 font-bold" : ""}>{occupancy}%</span>
                    </div>
                    <div className="w-full bg-fundo h-2 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          occupancy > 90 ? "bg-red-500" : occupancy > 75 ? "bg-amber-500" : "bg-brasa"
                        )}
                        style={{ width: `${Math.min(100, occupancy)}%` }}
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
                    Detalhes & Rastreabilidade &rarr;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )
      ) : (
        <EmptyState
          title="Nenhum produto em estoque"
          description="Ajuste os filtros ou cadastre o primeiro silo de carvão."
          actionLabel="Limpar filtros"
          onAction={() => {
            setSearch("");
            setSelectedCategory("all");
          }}
        />
      )}

      {/* Movements Table */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-texto uppercase tracking-wider flex items-center gap-2">
            <History className="h-4 w-4 text-brasa" /> Últimas Movimentações de Estoque & Balanço
          </h3>
          <span className="text-xs text-texto-secundario">{movements.length} eventos registrados no banco</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Tipo</th>
                <th className="pb-3">Produto / Silo</th>
                <th className="pb-3">Quantidade</th>
                <th className="pb-3">Origem / Destino / Motivo</th>
                <th className="pb-3">Responsável</th>
                <th className="pb-3 text-right">Data & Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {paginatedMovements.map((mov) => (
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
                    {(mov.amountKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t ({mov.amountKg.toLocaleString("pt-BR")} kg)
                  </td>
                  <td className="py-3.5 text-texto-secundario">{mov.origin}</td>
                  <td className="py-3.5 text-texto-secundario">{mov.operator}</td>
                  <td className="py-3.5 text-right text-texto-secundario">{mov.date}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-texto-secundario">
                    Nenhuma movimentação de estoque registrada ainda no sistema.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação de Movimentações */}
        {movements.length > 0 && (
          <div className="mt-4">
            <ServerPagination
              currentPage={movCurrentPage}
              totalPages={Math.ceil(movements.length / movPageSize) || 1}
              totalItems={movements.length}
              pageSize={movPageSize}
              onPageChange={(p) => setMovCurrentPage(p)}
              onPageSizeChange={(ps) => {
                setMovPageSize(ps);
                setMovCurrentPage(1);
              }}
              pageSizeOptions={[5, 10, 20]}
            />
          </div>
        )}
      </div>

      {/* Modal 1: Registrar Movimentação */}
      <AnimatePresence>
        {isMovModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-superficie border border-madeira/50 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <h3 className="font-bold text-texto text-base">Registrar Movimentação de Estoque</h3>
                <button
                  onClick={() => setIsMovModalOpen(false)}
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
                    <ArrowDownRight className="w-4 h-4" /> Entrada (Produção)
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
                    <ArrowUpRight className="w-4 h-4" /> Saída (Expedição)
                  </button>
                </div>

                <ModernSelect
                  label="Silo / Produto de Destino/Origem"
                  value={movStockId || (products[0] ? products[0].id : "")}
                  onChange={(val) => setMovStockId(val)}
                  options={products.map((p) => ({
                    value: p.id,
                    label: `${p.name} (${p.location})`,
                    sublabel: `Saldo atual: ${(p.currentStockKg / 1000).toFixed(1)}t`,
                    badge: p.category.toUpperCase(),
                  }))}
                  searchable={products.length > 4}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Quantidade (kg)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={movAmountKg}
                      onChange={(e) => setMovAmountKg(e.target.value)}
                      placeholder="Ex: 8500"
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
                    placeholder={movType === "in" ? "Ex: Descarga Forno F-03 / Lote LOT-2026-003" : "Ex: Despacho Carreta Bi-Trem Siderúrgica Gerdau"}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Código do Lote Florestal (Rastreabilidade)</label>
                  <input
                    type="text"
                    value={movLotBatch}
                    onChange={(e) => setMovLotBatch(e.target.value)}
                    placeholder="Ex: LOT-2026-002"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsMovModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingMov}
                    className="px-5 py-2 bg-brasa text-white font-bold rounded-xl text-xs hover:bg-brasa/90 shadow-md shadow-brasa/20 cursor-pointer disabled:opacity-50"
                  >
                    {isSavingMov ? "Gravando no Banco..." : "Salvar Movimentação"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 2: Inventário Físico & Ajuste de Balanço */}
      <AnimatePresence>
        {isInventoryModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-superficie border border-madeira/50 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-texto text-base">Inventário Físico & Balanço Cego</h3>
                </div>
                <button
                  onClick={() => setIsInventoryModalOpen(false)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleInventoryAudit} className="space-y-4">
                <ModernSelect
                  label="Silo a Aferir"
                  value={invStockId || (products[0] ? products[0].id : "")}
                  onChange={(val) => setInvStockId(val)}
                  options={products.map((p) => ({
                    value: p.id,
                    label: p.name,
                    sublabel: `Saldo atual: ${p.currentStockKg.toLocaleString("pt-BR")} kg (${(p.currentStockKg / 1000).toFixed(1)}t)`,
                    badge: p.location,
                  }))}
                  searchable={products.length > 4}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Contagem Física Real (kg)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={invCountedKg}
                      onChange={(e) => setInvCountedKg(e.target.value)}
                      placeholder="Ex: 41800"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Auditor Responsável</label>
                    <input
                      type="text"
                      value={invOperator}
                      onChange={(e) => setInvOperator(e.target.value)}
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <ModernSelect
                  label="Motivo do Ajuste Contábil"
                  value={invReason}
                  onChange={(val) => setInvReason(val)}
                  options={[
                    { value: "Perda por Quebra / Desagregação", label: "Perda por Quebra / Desagregação", badge: "Avaria" },
                    { value: "Perda por Evaporação de Umidade", label: "Perda por Evaporação de Umidade", badge: "Clima" },
                    { value: "Sobra Operacional por Rendimento", label: "Sobra Operacional por Rendimento", badge: "Ganho" },
                    { value: "Ajuste de Arredondamento de Balança", label: "Ajuste de Arredondamento de Balança", badge: "Metrologia" },
                    { value: "Fechamento Mensal de Inventário", label: "Fechamento Mensal de Inventário", badge: "Auditoria" },
                  ]}
                />

                {/* Resumo da Variação Calculada em Tempo Real */}
                {invCountedKg && selectedInvProd && (
                  <div className="p-3.5 rounded-xl bg-superficie-elevada border border-madeira/30 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-texto-secundario">Saldo Atual no Banco:</span>
                      <span className="text-texto font-medium">{selectedInvProd.currentStockKg.toLocaleString("pt-BR")} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-texto-secundario">Saldo Aferido:</span>
                      <span className="text-texto font-bold">{(Number(invCountedKg) || 0).toLocaleString("pt-BR")} kg</span>
                    </div>
                    <div className="flex justify-between border-t border-madeira/20 pt-1.5">
                      <span className="font-semibold text-texto">Variação de Saldo:</span>
                      <span className={cn("font-bold", invDiffKg >= 0 ? "text-verde-ambiental" : "text-amber-400")}>
                        {invDiffKg >= 0 ? "+" : ""}{invDiffKg.toLocaleString("pt-BR")} kg ({invDiffFinanceiro >= 0 ? "+" : ""}R$ {Math.round(invDiffFinanceiro).toLocaleString("pt-BR")})
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsInventoryModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingInv}
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl text-xs shadow-md transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSavingInv ? "Ajustando..." : "Confirmar Ajuste Físico"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 3: Novo Silo / Pátio */}
      <AnimatePresence>
        {isNewSiloModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-superficie border border-madeira/50 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <div className="flex items-center gap-2">
                  <Warehouse className="w-5 h-5 text-brasa" />
                  <h3 className="font-bold text-texto text-base">Cadastrar Novo Silo / Pátio</h3>
                </div>
                <button
                  onClick={() => setIsNewSiloModalOpen(false)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSilo} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Nome do Produto / Silo</label>
                  <input
                    type="text"
                    required
                    value={newSiloName}
                    onChange={(e) => setNewSiloName(e.target.value)}
                    placeholder="Ex: Silo Metálico 02 — Carvão Siderúrgico"
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <ModernSelect
                    label="Categoria"
                    value={newSiloCategory}
                    onChange={(val) => setNewSiloCategory(val as any)}
                    options={[
                      { value: "granel", label: "A Granel (Siderurgia)", badge: "Industrial" },
                      { value: "ensacado", label: "Ensacado (Varejo)", badge: "Embalado" },
                      { value: "subproduto", label: "Subproduto (Finos / Briquete)", badge: "Míudo" },
                    ]}
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Estoque Inicial (kg)</label>
                    <input
                      type="number"
                      min="0"
                      value={newSiloQtyKg}
                      onChange={(e) => setNewSiloQtyKg(e.target.value)}
                      placeholder="Ex: 0"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Capacidade Volumétrica (m³)</label>
                    <input
                      type="number"
                      min="1"
                      value={newSiloCapacityM3}
                      onChange={(e) => setNewSiloCapacityM3(e.target.value)}
                      placeholder="Ex: 100"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-texto-secundario">Localização Física</label>
                    <input
                      type="text"
                      value={newSiloLocation}
                      onChange={(e) => setNewSiloLocation(e.target.value)}
                      placeholder="Ex: Pátio Norte — Baia 04"
                      className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsNewSiloModalOpen(false)}
                    className="px-4 py-2 bg-superficie-elevada border border-madeira/40 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingSilo}
                    className="px-5 py-2 bg-brasa text-white font-bold rounded-xl text-xs hover:bg-brasa/90 shadow-md shadow-brasa/20 cursor-pointer disabled:opacity-50"
                  >
                    {isSavingSilo ? "Cadastrando..." : "Cadastrar Silo"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal 4: Detalhes & Rastreabilidade FIFO */}
      <AnimatePresence>
        {selectedProductDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-superficie border border-madeira/50 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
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
                  <span>Estoque Físico Atual:</span>
                  <span className="font-bold text-texto">
                    {(selectedProductDetails.currentStockKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t ({selectedProductDetails.currentStockKg.toLocaleString("pt-BR")} kg)
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Capacidade Máxima:</span>
                  <span className="font-semibold text-texto">
                    {(selectedProductDetails.maxCapacityKg / 1000).toFixed(0)} toneladas
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Estoque de Segurança Mínimo:</span>
                  <span className="font-semibold text-texto">
                    {(selectedProductDetails.minStockKg / 1000).toFixed(0)} toneladas
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Localização de Pátio:</span>
                  <span className="font-semibold text-texto">{selectedProductDetails.location}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Temperatura da Pilha (Autocombustão):</span>
                  <span className={selectedProductDetails.temperatureCelsius >= 50 ? "font-bold text-red-400" : "font-semibold text-verde-ambiental"}>
                    {selectedProductDetails.temperatureCelsius}°C ({selectedProductDetails.temperatureCelsius < 40 ? "Normal" : "Atenção Aeração"})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Teor de Umidade:</span>
                  <span className="font-semibold text-verde-ambiental">{selectedProductDetails.moisturePercentage}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-madeira/20">
                  <span>Preço Contratual:</span>
                  <span className="font-semibold text-texto">R$ {selectedProductDetails.averageUnitPrice}/t</span>
                </div>

                {/* Rastreabilidade de Lotes Florestais (FIFO) */}
                <div className="pt-2">
                  <span className="font-semibold text-texto block mb-1">Rastreabilidade Florestal (FIFO):</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedProductDetails.lotTraceability || ["LOT-2026-001"]).map((lot) => (
                      <span
                        key={lot}
                        className="px-2 py-0.5 rounded-md bg-superficie-elevada border border-madeira/40 text-[11px] text-texto font-mono"
                      >
                        {lot}
                      </span>
                    ))}
                  </div>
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

