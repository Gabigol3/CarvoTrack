"use client";

import { MetricCard } from "@/components/shared/metric-card";
import { useData } from "@/contexts/data-context";
import { Calendar, TrendingUp, BarChart3, Percent } from "lucide-react";

export function ProductionMetrics() {
  const { metrics } = useData();

  // Derivando estimativas simples a partir da produção do mês para fins de demonstração
  const dailyValue = `${(metrics.totalProductionKgThisMonth / 30 / 1000).toFixed(1)} t`;
  const weeklyValue = `${(metrics.totalProductionKgThisMonth / 4 / 1000).toFixed(1)} t`;
  const monthlyValue = `${(metrics.totalProductionKgThisMonth / 1000).toFixed(1)} t`;
  const yieldAvg = `${metrics.avgYieldPercentage.toFixed(1)}%`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      <MetricCard
        title="Produção Hoje (Est.)"
        value={dailyValue}
        change="Média diária projetada"
        changeType="neutral"
        icon={Calendar}
      />
      <MetricCard
        title="Produção Semanal (Est.)"
        value={weeklyValue}
        change="Média semanal projetada"
        changeType="neutral"
        icon={TrendingUp}
      />
      <MetricCard
        title="Produção Mensal"
        value={monthlyValue}
        change="Volume real concluído"
        changeType="positive"
        icon={BarChart3}
      />
      <MetricCard
        title="Rendimento Médio"
        value={yieldAvg}
        change="Todos os fornos"
        changeType="positive"
        icon={Percent}
      />
    </div>
  );
}
