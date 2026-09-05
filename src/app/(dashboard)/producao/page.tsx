"use client";

import { useState, useMemo } from "react";
import { ProductionMetrics } from "@/components/production/production-metrics";
import { ProductionFilters } from "@/components/production/production-filters";
import { ProductionComparisonChart } from "@/components/production/production-comparison-chart";
import { ProductionTable } from "@/components/production/production-table";
import { EmptyState } from "@/components/shared/empty-state";
import { useData } from "@/contexts/data-context";
import { ProductionRecord, ProductionStatus } from "@/types/production";

const mapLotStatusToProductionStatus = (status: string): ProductionStatus => {
  if (status === "completed") return "completed";
  if (status === "cancelled") return "cancelled";
  if (status === "cooling") return "cooling";
  if (status === "drying") return "drying";
  return "in_progress";
};

export default function ProducaoPage() {
  const { lots } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  const records: ProductionRecord[] = useMemo(() => {
    return lots.map((l) => ({
      id: l.id,
      batchCode: l.code,
      furnaceId: l.furnaceId || "",
      furnaceName: l.furnaceName || "N/A",
      woodType: l.woodType,
      initialWeightKg: l.initialWeightKg,
      finalWeightKg: l.finalWeightKg || 0,
      yieldPercentage: l.yieldPercentage || 0,
      durationHours: 0,
      avgTemperatureCelsius: 0,
      operatorName: l.operatorName || "",
      startDate: l.startedAt ? new Date(l.startedAt).toLocaleDateString("pt-BR") : "—",
      endDate: l.completedAt ? new Date(l.completedAt).toLocaleDateString("pt-BR") : "Em andamento",
      status: mapLotStatusToProductionStatus(l.status),
      unitId: "unit_001",
    }));
  }, [lots]);

  const filteredRecords = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase();
    return records.filter(
      (r) =>
        r.batchCode.toLowerCase().includes(q) ||
        r.furnaceName.toLowerCase().includes(q) ||
        r.operatorName.toLowerCase().includes(q) ||
        r.woodType.toLowerCase().includes(q)
    );
  }, [searchQuery, records]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-texto">
            Acompanhamento de Produção
          </h1>
          <p className="text-sm text-texto-secundario mt-1">
            Gestão consolidada de bateladas, rendimento gravimétrico e volume produzido.
          </p>
        </div>
      </div>

      {/* 4 KPI Metrics */}
      <ProductionMetrics />

      {/* Filter and Search Bar */}
      <ProductionFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
      />

      {/* Comparative Furnace Chart */}
      <ProductionComparisonChart />

      {/* Production Batches Table / List */}
      {filteredRecords.length > 0 ? (
        <ProductionTable records={filteredRecords} />
      ) : (
        <EmptyState
          title="Nenhuma produção encontrada"
          description="Não encontramos registros com os filtros e busca aplicados. Tente ajustar o termo de pesquisa."
          actionLabel="Limpar busca"
          onAction={() => setSearchQuery("")}
        />
      )}
    </div>
  );
}
