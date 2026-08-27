"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  Package,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Search,
  Layers,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  DollarSign,
  Filter
} from "lucide-react";
import { cn } from "@/lib/utils";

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

const INITIAL_STOCK: StockProduct[] = [
  {
    id: "prod-1",
    name: "CarvÃ£o SiderÃºrgico a Granel",
    category: "granel",
    currentStockKg: 145000,
    minStockKg: 50000,
    maxCapacityKg: 200000,
    location: "Silo Principal â€” Setor A",
    averageUnitPrice: 850, // por tonelada
    moisturePercentage: 5.8,
    lastUpdated: "Hoje, 14:30",
  },
  {
    id: "prod-2",
    name: "CarvÃ£o Vegetal Ensacado 15kg (Premium)",
    category: "ensacado",
    currentStockKg: 42000,
    minStockKg: 15000,
    maxCapacityKg: 60000,
    location: "GalpÃ£o de ExpediÃ§Ã£o â€” Bloco B1",
    averageUnitPrice: 1200,
    moisturePercentage: 6.2,
    lastUpdated: "Hoje, 11:15",
  },
  {
    id: "prod-3",
    name: "CarvÃ£o Vegetal Ensacado 5kg (Varejo)",
    category: "ensacado",
    currentStockKg: 14500,
    minStockKg: 10000,
    maxCapacityKg: 30000,
    location: "GalpÃ£o de ExpediÃ§Ã£o â€” Bloco B2",
    averageUnitPrice: 1400,
    moisturePercentage: 6.0,
    lastUpdated: "Ontem, 17:40",
  },
  {
    id: "prod-4",
    name: "Briquetes EcolÃ³gicos de CarvÃ£o",
    category: "subproduto",
    currentStockKg: 18200,
    minStockKg: 5000,
    maxCapacityKg: 25000,
    location: "GalpÃ£o de Prensagem â€” Bloco C",
    averageUnitPrice: 680,
    moisturePercentage: 4.5,
    lastUpdated: "Hoje, 09:20",
  },
  {
    id: "prod-5",
    name: "Finos de CarvÃ£o (Subproduto Filtrado)",
    category: "subproduto",
    currentStockKg: 8400,
    minStockKg: 2000,
    maxCapacityKg: 20000,
    location: "Silo 4 â€” Reaproveitamento",
    averageUnitPrice: 320,
    moisturePercentage: 7.1,
    lastUpdated: "24/08/2026",
  },
];

const MOVEMENTS = [
  {
    id: "mov-1",
    type: "in",
    product: "CarvÃ£o SiderÃºrgico a Granel",
    amountKg: 13400,
    origin: "Descarga Forno 06 (Lote LOT-2026-006)",
    date: "Hoje, 14:30",
    operator: "Roberto Lima",
  },
  {
    id: "mov-2",
    type: "out",
    product: "CarvÃ£o Vegetal Ensacado 15kg (Premium)",
    amountKg: 8500,
    origin: "ExpediÃ§Ã£o Pedido PED-2026-002 (Distribuidora NorteMinas)",
    date: "Hoje, 10:45",
    operator: "Carlos Mendes",
  },
  {
    id: "mov-3",
    type: "in",
    product: "Briquetes EcolÃ³gicos de CarvÃ£o",
    amountKg: 3200,
    origin: "Prensagem Lote BQ-04",
    date: "Ontem, 16:15",
    operator: "Ana Paula Reis",
  },
  {
    id: "mov-4",
    type: "out",
    product: "CarvÃ£o SiderÃºrgico a Granel",
    amountKg: 25000,
    origin: "Carregamento Carreta 03 â€” SiderÃºrgica Minasligas",
    date: "Ontem, 08:30",
    operator: "Carlos Mendes",
  },
];

export default function EstoquesPage() {
  const [products] = useState<StockProduct[]>(INITIAL_STOCK);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const totalStockKg = products.reduce((acc, p) => acc + p.currentStockKg, 0);
  const totalCapacityKg = products.reduce((acc, p) => acc + p.maxCapacityKg, 0);
  const totalValue = products.reduce((acc, p) => acc + (p.currentStockKg / 1000) * p.averageUnitPrice, 0);
  const totalOccupancy = Math.round((totalStockKg / totalCapacityKg) * 100);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
          title="GestÃ£o de Estoques & PÃ¡tio"
          description="InventÃ¡rio em tempo real de carvÃ£o vegetal, ensacados e subprodutos nos silos e galpÃµes."
        />
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-fundo font-bold text-sm shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all">
          <Plus className="w-4 h-4" />
          Registrar MovimentaÃ§Ã£o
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
            <span className="text-3xl font-black text-texto">{(totalStockKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })}</span>
            <span className="text-lg font-bold text-brasa">toneladas</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">DistribuÃ­do em 5 silos e galpÃµes</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">OcupaÃ§Ã£o de PÃ¡tio</span>
            <Layers className="w-5 h-5 text-ambar" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">{totalOccupancy}%</span>
            <span className="text-xs text-verde-ambiental font-semibold">Capacidade estÃ¡vel</span>
          </div>
          <div className="w-full bg-superficie-elevada h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-ambar h-full rounded-full transition-all" style={{ width: `${totalOccupancy}%` }} />
          </div>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Valor em PÃ¡tio</span>
            <DollarSign className="w-5 h-5 text-verde-ambiental" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-texto">R$ {Math.round(totalValue).toLocaleString("pt-BR")}</span>
          </div>
          <span className="text-xs text-texto-secundario mt-2">Baseado no preÃ§o mÃ©dio contratual</span>
        </div>

        <div className="flex flex-col p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex items-center justify-between text-texto-secundario mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">Conformidade TÃ©cnica</span>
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
                "px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all",
                selectedCategory === cat.id
                  ? "bg-brasa text-fundo"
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
            placeholder="Buscar por produto ou localizaÃ§Ã£o..."
            className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-xs text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
          />
        </div>
      </div>

      {/* Products Grid */}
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
                    <span>LocalizaÃ§Ã£o:</span>
                    <span className="font-semibold text-texto">{product.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Umidade MÃ©dia:</span>
                    <span className="font-semibold text-verde-ambiental">{product.moisturePercentage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>PreÃ§o MÃ©dio / Ton:</span>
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
                <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="text-brasa font-bold hover:underline">Detalhes &rarr;</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Movements Table */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <h3 className="text-sm font-bold text-texto uppercase tracking-wider mb-4">
          Ãšltimas MovimentaÃ§Ãµes de Estoque
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-madeira/40 text-texto-secundario font-semibold uppercase tracking-wider">
              <tr>
                <th className="pb-3">Tipo</th>
                <th className="pb-3">Produto</th>
                <th className="pb-3">Quantidade</th>
                <th className="pb-3">Origem / Destino</th>
                <th className="pb-3">ResponsÃ¡vel</th>
                <th className="pb-3 text-right">Data & Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-madeira/20">
              {MOVEMENTS.map((mov) => (
                <tr key={mov.id} className="hover:bg-superficie-elevada/40 transition-colors">
                  <td className="py-3.5">
                    {mov.type === "in" ? (
                      <span className="inline-flex items-center gap-1 text-verde-ambiental font-bold bg-verde-ambiental/10 px-2 py-0.5 rounded-md border border-verde-ambiental/20">
                        <ArrowDownRight className="w-3.5 h-3.5" /> Entrada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-ambar font-bold bg-ambar/10 px-2 py-0.5 rounded-md border border-ambar/20">
                        <ArrowUpRight className="w-3.5 h-3.5" /> SaÃ­da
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
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}


