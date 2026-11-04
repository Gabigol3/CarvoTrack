"use client";

import React from "react";
import { Table, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewMode = "table" | "grid";

interface ViewToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
  tableLabel?: string;
  gridLabel?: string;
}

export function ViewToggle({
  mode,
  onChange,
  className,
  tableLabel = "Tabela",
  gridLabel = "Cards",
}: ViewToggleProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center p-1 rounded-xl bg-superficie border border-madeira/50 shrink-0",
        className
      )}
    >
      <button
        type="button"
        onClick={() => onChange("table")}
        title="Visualização em Tabela (ideal para muitos registros)"
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
          mode === "table"
            ? "bg-brasa text-carvao-profundo shadow-sm font-bold"
            : "text-texto-secundario hover:text-texto hover:bg-superficie-elevada/60"
        )}
      >
        <Table className="w-3.5 h-3.5" />
        <span>{tableLabel}</span>
      </button>

      <button
        type="button"
        onClick={() => onChange("grid")}
        title="Visualização em Cards"
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
          mode === "grid"
            ? "bg-brasa text-carvao-profundo shadow-sm font-bold"
            : "text-texto-secundario hover:text-texto hover:bg-superficie-elevada/60"
        )}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span>{gridLabel}</span>
      </button>
    </div>
  );
}
