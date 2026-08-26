"use client";

import { Search, ChevronDown, Filter } from "lucide-react";

interface ProductionFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
}

export function ProductionFilters({
  searchQuery,
  onSearchChange,
  selectedPeriod,
  onPeriodChange,
}: ProductionFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-superficie border border-madeira/50 p-3 lg:p-4 rounded-2xl">
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-texto-secundario" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por lote, forno ou operador..."
          className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl pl-10 pr-4 py-2 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors"
        />
      </div>

      {/* Filter Dropdowns */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1 sm:pb-0">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 cursor-pointer text-xs font-medium text-texto-secundario hover:text-texto transition-colors shrink-0">
          <Filter className="h-3.5 w-3.5 text-brasa" />
          <span>Todos os Fornos</span>
          <ChevronDown className="h-3 w-3" />
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 cursor-pointer text-xs font-medium text-texto-secundario hover:text-texto transition-colors shrink-0">
          <span>Unidade Matriz</span>
          <ChevronDown className="h-3 w-3" />
        </div>

        <button
          type="button"
          onClick={() => onPeriodChange(selectedPeriod === "month" ? "week" : "month")}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 cursor-pointer text-xs font-medium text-texto-secundario hover:text-texto transition-colors shrink-0"
        >
          <span>{selectedPeriod === "month" ? "Este Mês" : "Últimos 7 dias"}</span>
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
