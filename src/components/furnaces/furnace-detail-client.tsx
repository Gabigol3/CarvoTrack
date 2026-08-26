"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Flame,
  Thermometer,
  Clock,
  User,
  Wifi,
  WifiOff,
  Box,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Timeline } from "@/components/shared/timeline";
import { useData } from "@/contexts/data-context";
import { mockFurnaceEvents, mockTemperatureHistory } from "@/data/furnaces-mock";
import { FURNACE_STATUS_LABELS, FURNACE_STATUS_COLORS } from "@/types/furnace";
import { TemperatureChart } from "@/components/furnaces/temperature-chart";
import { motion } from "framer-motion";

export function FurnaceDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { furnaces } = useData();
  const furnace = furnaces.find((f) => f.id === id);

  if (!furnace) return notFound();

  const statusStyle = FURNACE_STATUS_COLORS[furnace.status];
  const events = mockFurnaceEvents[furnace.id] ?? [];
  const tempHistory = mockTemperatureHistory[furnace.id] ?? [];


  const timelineEvents = events.map((evt) => ({
    id: evt.id,
    title: evt.title,
    description: evt.description,
    time: evt.timestamp,
    status: evt.type === "success" ? "completed" as const : evt.type === "warning" ? "active" as const : "pending" as const,
  }));

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Back nav */}
      <Link
        href="/fornos"
        className="inline-flex items-center gap-1.5 text-sm text-texto-secundario hover:text-texto transition-colors w-fit"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para Fornos
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-superficie-elevada border border-madeira/50">
            <Flame className="w-7 h-7 text-brasa" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl lg:text-3xl font-bold text-texto tracking-tight">
                {furnace.name}
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                  statusStyle.bg, statusStyle.text
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot, furnace.status === "carbonization" && "animate-pulse")} />
                {FURNACE_STATUS_LABELS[furnace.status]}
              </span>
            </div>
            <p className="text-sm text-texto-secundario mt-0.5">
              {furnace.code} — {furnace.location}
            </p>
          </div>
        </div>

        {/* Sensor status */}
        <div className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold",
          furnace.sensorOnline
            ? "bg-verde-ambiental/10 border-verde-ambiental/20 text-verde-ambiental"
            : "bg-red-500/10 border-red-500/20 text-red-400"
        )}>
          {furnace.sensorOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          {furnace.sensorOnline ? "Sensor online" : "Sensor offline"}
        </div>
      </div>

      {/* Key metrics row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Temperatura",
            value: furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—",
            sub: furnace.targetTemperature ? `Meta: ${furnace.targetTemperature}°C` : undefined,
            icon: <Thermometer className="w-4 h-4 text-brasa" />,
          },
          {
            label: "Progresso",
            value: `${furnace.progressPercentage}%`,
            sub: furnace.currentStage ?? undefined,
            icon: <Clock className="w-4 h-4 text-ambar" />,
          },
          {
            label: "Operador",
            value: furnace.operatorName ?? "—",
            icon: <User className="w-4 h-4 text-texto-secundario" />,
          },
          {
            label: "Lote Associado",
            value: furnace.currentBatchCode ?? "Nenhum",
            icon: <Box className="w-4 h-4 text-texto-secundario" />,
          },
        ].map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className="flex flex-col gap-2 bg-superficie rounded-2xl border border-madeira/50 p-5"
          >
            <div className="flex items-center gap-2">
              {metric.icon}
              <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">
                {metric.label}
              </span>
            </div>
            <span className="text-xl font-bold text-texto">{metric.value}</span>
            {metric.sub && (
              <span className="text-xs text-texto-secundario">{metric.sub}</span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Progress bar (full width) */}
      {furnace.progressPercentage > 0 && (
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
              Progresso da Operação
            </span>
            <span className="text-sm font-bold text-texto">{furnace.progressPercentage}%</span>
          </div>
          <ProgressBar value={furnace.progressPercentage} />
          {furnace.estimatedCompletionAt && (
            <p className="text-xs text-texto-secundario mt-2">
              Previsão de conclusão: {new Date(furnace.estimatedCompletionAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </div>
      )}

      {/* Charts and Timeline row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Temperature chart */}
        {tempHistory.length > 0 && (
          <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
              Histórico de Temperatura
            </h3>
            <TemperatureChart data={tempHistory} />
          </div>
        )}

        {/* Events timeline */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
            Eventos do Forno
          </h3>
          {timelineEvents.length > 0 ? (
            <Timeline events={timelineEvents} />
          ) : (
            <p className="text-sm text-texto-secundario py-8 text-center">
              Nenhum evento registrado.
            </p>
          )}
        </div>
      </div>

      {/* Info section */}
      <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
          Informações do Forno
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8">
          {[
            { label: "Código", value: furnace.code },
            { label: "Unidade", value: furnace.unitName },
            { label: "Localização", value: furnace.location },
            { label: "Capacidade", value: `${(furnace.capacityKg / 1000).toLocaleString("pt-BR")} t` },
            { label: "Total de bateladas", value: furnace.totalBatches.toString() },
            { label: "Cadastrado em", value: new Date(furnace.createdAt).toLocaleDateString("pt-BR") },
          ].map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <span className="text-[11px] text-texto-secundario font-medium">{item.label}</span>
              <span className="text-sm font-semibold text-texto">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
