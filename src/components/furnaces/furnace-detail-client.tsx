"use client";

import { use, useState } from "react";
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
  Cpu,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Timeline } from "@/components/shared/timeline";
import { useData } from "@/contexts/data-context";

import { FURNACE_STATUS_LABELS, FURNACE_STATUS_COLORS, FurnaceEvent, TemperatureReading } from "@/types/furnace";
import { TemperatureChart } from "@/components/furnaces/temperature-chart";
import { motion } from "framer-motion";

export function FurnaceDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { furnaces, sensors, updateFurnace, updateSensor, isHydrated } = useData();
  const furnace = furnaces.find((f) => f.id === id);
  const [selectedSensorId, setSelectedSensorId] = useState("");

  if (!isHydrated) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-madeira border-t-brasa animate-spin" />
      </div>
    );
  }

  if (!furnace) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-superficie rounded-2xl border border-madeira/50">
        <div className="p-3.5 rounded-full bg-madeira/30 text-madeira-clara mb-3">
          <Flame className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-texto">Forno não encontrado</h2>
        <p className="text-xs text-texto-secundario mt-1 mb-5 max-w-sm">
          O forno de identificador <code className="text-brasa font-mono bg-superficie-elevada px-1.5 py-0.5 rounded">{id}</code> não foi localizado no sistema ou foi excluído.
        </p>
        <Link
          href="/fornos"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo font-bold text-xs hover:bg-brasa/90 transition-all shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Lista de Fornos
        </Link>
      </div>
    );
  }

  const statusStyle = FURNACE_STATUS_COLORS[furnace.status];
  const events: FurnaceEvent[] = [];
  const tempHistory: TemperatureReading[] = [];


  const timelineEvents = events.map((evt) => ({
    id: evt.id,
    title: evt.title,
    description: evt.description,
    time: evt.timestamp,
    status: evt.type === "success" ? "completed" as const : evt.type === "warning" ? "active" as const : "pending" as const,
  }));

  const linkedSensors = sensors.filter(s => furnace.sensorIds?.includes(s.id));
  const availableSensors = sensors.filter(s => !s.furnaceId);

  const handleLinkSensor = () => {
    if (!selectedSensorId) return;
    const sensor = sensors.find(s => s.id === selectedSensorId);
    if (!sensor) return;

    updateFurnace(furnace.id, {
      sensorIds: [...(furnace.sensorIds || []), selectedSensorId],
      sensorOnline: sensor.status === 'active' || (furnace.sensorIds?.length ? furnace.sensorOnline : false)
    });
    updateSensor(selectedSensorId, { furnaceId: furnace.id });
    setSelectedSensorId("");
  };

  const handleUnlinkSensor = (sensorId: string) => {
    const newSensorIds = (furnace.sensorIds || []).filter(id => id !== sensorId);
    updateFurnace(furnace.id, {
      sensorIds: newSensorIds,
      sensorOnline: newSensorIds.length > 0 ? furnace.sensorOnline : false
    });
    updateSensor(sensorId, { furnaceId: null });
  };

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
            { label: "Modelo", value: furnace.model || "—" },
            { label: "Tipo", value: furnace.type || "—" },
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

      {/* Sensors section */}
      <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Sensores Vinculados
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={selectedSensorId}
              onChange={(e) => setSelectedSensorId(e.target.value)}
              className="bg-superficie-elevada border border-madeira/50 rounded-lg px-3 py-1.5 text-xs text-texto"
            >
              <option value="">— Selecionar Sensor —</option>
              {availableSensors.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
            <button
              onClick={handleLinkSensor}
              disabled={!selectedSensorId}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brasa text-white text-xs font-bold hover:bg-brasa/90 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Vincular
            </button>
          </div>
        </div>
        
        {linkedSensors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {linkedSensors.map(sensor => (
              <div key={sensor.id} className="flex items-center justify-between p-4 rounded-xl border border-madeira/30 bg-superficie-elevada">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-superficie border border-madeira/50">
                    <Cpu className="w-4 h-4 text-texto-secundario" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-texto">{sensor.name}</p>
                    <p className="text-xs text-texto-secundario">{sensor.type} • {sensor.code}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleUnlinkSensor(sensor.id)}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-texto-secundario hover:text-red-500 transition-colors"
                  title="Desvincular sensor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-texto-secundario py-4 text-center">
            Nenhum sensor vinculado a este forno.
          </p>
        )}
      </div>
    </div>
  );
}
