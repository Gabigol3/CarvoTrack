"use client";

import { ProductionRecord } from "@/types/production";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductionTableProps {
  records: ProductionRecord[];
}

export function ProductionTable({ records }: ProductionTableProps) {
  const getStatusBadge = (status: ProductionRecord["status"]) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1B271A] text-verde-ambiental border border-verde-ambiental/20">
            <span className="h-1.5 w-1.5 rounded-full bg-verde-ambiental" />
            Concluído
          </span>
        );
      case "in_progress":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#2A1D14] text-brasa border border-brasa/20">
            <span className="h-1.5 w-1.5 rounded-full bg-brasa animate-pulse" />
            Carbonização
          </span>
        );
      case "cooling":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#261E14] text-ambar border border-ambar/20">
            <span className="h-1.5 w-1.5 rounded-full bg-ambar" />
            Resfriando
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-superficie-elevada text-texto-secundario border border-madeira/50">
            <span className="h-1.5 w-1.5 rounded-full bg-texto-secundario" />
            {status}
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 overflow-hidden">
      <div className="p-5 lg:p-6 border-b border-madeira/40 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1">
            Histórico de Bateladas
          </h3>
          <p className="text-sm font-medium text-texto">
            {records.length} produções registradas
          </p>
        </div>
      </div>

      {/* Desktop & Tablet Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-madeira/40 bg-superficie-elevada/40 text-[11px] font-semibold uppercase tracking-wider text-texto-secundario">
              <th className="py-3.5 px-6">Lote / ID</th>
              <th className="py-3.5 px-4">Forno</th>
              <th className="py-3.5 px-4">Tipo de Madeira</th>
              <th className="py-3.5 px-4 text-right">Carvão (t)</th>
              <th className="py-3.5 px-4 text-right">Rendimento</th>
              <th className="py-3.5 px-4">Início / Fim</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-6 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-madeira/30 text-sm">
            {records.map((record) => (
              <tr 
                key={record.id} 
                className="hover:bg-superficie-elevada/50 transition-colors group"
              >
                <td className="py-4 px-6 font-semibold text-texto">
                  {record.batchCode}
                </td>
                <td className="py-4 px-4 font-medium text-texto">
                  {record.furnaceName}
                </td>
                <td className="py-4 px-4 text-texto-secundario text-xs">
                  {record.woodType}
                </td>
                <td className="py-4 px-4 text-right font-bold text-texto">
                  {(record.finalWeightKg / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} t
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={cn(
                    "font-semibold",
                    record.yieldPercentage >= 33 ? "text-verde-ambiental" : "text-ambar"
                  )}>
                    {record.yieldPercentage.toFixed(1)}%
                  </span>
                </td>
                <td className="py-4 px-4 text-xs text-texto-secundario">
                  <div>{record.startDate}</div>
                  <div className="text-[11px] opacity-75">{record.endDate}</div>
                </td>
                <td className="py-4 px-4">
                  {getStatusBadge(record.status)}
                </td>
                <td className="py-4 px-6 text-right">
                  <Link
                    href={`/producao/${record.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-texto-secundario group-hover:text-brasa transition-colors"
                  >
                    Detalhes <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (Automatic Responsive Transformation) */}
      <div className="md:hidden divide-y divide-madeira/30">
        {records.map((record) => (
          <Link
            key={record.id}
            href={`/producao/${record.id}`}
            className="flex flex-col gap-3 p-4 hover:bg-superficie-elevada/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-texto">{record.batchCode}</span>
              {getStatusBadge(record.status)}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-texto-secundario">Forno: </span>
                <span className="font-semibold text-texto">{record.furnaceName}</span>
              </div>
              <div>
                <span className="text-texto-secundario">Rendimento: </span>
                <span className="font-semibold text-verde-ambiental">{record.yieldPercentage.toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-texto-secundario">Produção: </span>
                <span className="font-semibold text-texto">{(record.finalWeightKg / 1000).toFixed(1)} t</span>
              </div>
              <div>
                <span className="text-texto-secundario">Madeira: </span>
                <span className="text-texto truncate">{record.woodType}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-madeira/20 text-[11px] text-texto-secundario">
              <span>{record.startDate} → {record.endDate}</span>
              <span className="text-brasa font-semibold flex items-center">
                Ver detalhes <ChevronRight className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
