"use client";

import { use, useState, useMemo } from "react";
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
  Play,
  FastForward,
  CheckCircle2,
  RotateCcw,
  StopCircle,
  AlertTriangle,
  Sliders,
  Settings2,
  Activity,
  Layers,
  ChevronRight,
  Sparkles,
  Wrench,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Timeline } from "@/components/shared/timeline";
import { useData } from "@/contexts/data-context";
import { showToast } from "@/lib/toast";

import { Furnace, FURNACE_STATUS_LABELS, FURNACE_STATUS_COLORS, FurnaceEvent, TemperatureReading } from "@/types/furnace";
import { TemperatureChart } from "@/components/furnaces/temperature-chart";
import { FurnaceValveControls } from "@/components/furnaces/furnace-valve-controls";
import { FurnaceSafetyChecklist } from "@/components/furnaces/furnace-safety-checklist";
import { FurnaceMaintenanceModal } from "@/components/furnaces/furnace-maintenance-modal";
import { motion, AnimatePresence } from "framer-motion";

export const CARBONIZATION_STAGES = [
  {
    index: 1,
    key: "loading",
    name: "Carregamento e Ignição",
    progress: 15,
    temp: 150,
    targetTemp: 450,
    desc: "Enchimento com madeira seca e queima inicial nos tizões.",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    index: 2,
    key: "drying",
    name: "Secagem e Desidratação",
    progress: 40,
    temp: 240,
    targetTemp: 450,
    desc: "Evaporação da umidade higroscópica da madeira (fumaça branca densa).",
    color: "text-orange-500",
    bg: "bg-orange-500/10",
  },
  {
    index: 3,
    key: "carbonization",
    name: "Carbonização e Pirólise Ativa",
    progress: 70,
    temp: 470,
    targetTemp: 450,
    desc: "Reação exotérmica de decomposição térmica (fumaça azulada).",
    color: "text-brasa",
    bg: "bg-brasa/10",
  },
  {
    index: 4,
    key: "cooling",
    name: "Resfriamento e Vedação",
    progress: 90,
    temp: 140,
    targetTemp: 60,
    desc: "Forno totalmente selado com barro, câmara isolada sem oxigênio.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    index: 5,
    key: "finished",
    name: "Concluído / Pronto para Descarga",
    progress: 100,
    temp: 36,
    targetTemp: 35,
    desc: "Temperatura segura (< 50°C), pronto para abertura e pesagem.",
    color: "text-verde-ambiental",
    bg: "bg-verde-ambiental/10",
  },
];

export function FurnaceDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { furnaces, lots, sensors, updateFurnace, updateLot, updateSensor, addHistory, isHydrated } = useData();
  const furnace = furnaces.find((f) => f.id === id);

  const [selectedSensorId, setSelectedSensorId] = useState("");
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isTempModalOpen, setIsTempModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);

  // Form states
  const [selectedLotId, setSelectedLotId] = useState("");
  const [operatorInput, setOperatorInput] = useState("Carlos Mendes (Operador)");
  const [tempInput, setTempInput] = useState(furnace?.currentTemperature ? String(furnace.currentTemperature) : "450");
  const [targetTempInput, setTargetTempInput] = useState(furnace?.targetTemperature ? String(furnace.targetTemperature) : "450");
  const [progressSlider, setProgressSlider] = useState(furnace?.progressPercentage ?? 0);

  const availableLots = useMemo(() => lots.filter((l) => l.status === "available"), [lots]);
  const linkedSensors = sensors.filter((s) => furnace?.sensorIds?.includes(s.id));
  const availableSensors = sensors.filter((s) => !s.furnaceId);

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

  // ── Handlers Operacionais ──

  const handleStartBatch = () => {
    if (!selectedLotId) {
      showToast("Selecione um lote de madeira disponível.", "warning");
      return;
    }

    const lot = lots.find((l) => l.id === selectedLotId);
    if (!lot) return;

    const now = new Date().toISOString();

    updateFurnace(furnace.id, {
      status: "producing",
      currentBatchCode: lot.code,
      currentLotId: lot.id,
      currentStage: "Carregamento e Ignição",
      progressPercentage: 15,
      currentTemperature: 150,
      targetTemperature: Number(targetTempInput) || 450,
      operationStartedAt: now,
      estimatedCompletionAt: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
      operatorName: operatorInput || "Operador de Turno",
      sensorOnline: linkedSensors.length > 0 ? true : furnace.sensorOnline,
    });

    updateLot(lot.id, {
      status: "carbonization",
      furnaceId: furnace.id,
      furnaceName: furnace.name,
      startedAt: now,
      progressPercentage: 15,
    });

    showToast(`Batelada iniciada com sucesso com o lote ${lot.code}!`, "success");
    setIsStartModalOpen(false);
  };

  const handleAdvanceStage = () => {
    const lot = lots.find((l) => l.id === furnace.currentLotId);
    let nextStage = "Secagem e Desidratação";
    let nextStatus: Furnace["status"] = "drying";
    let nextPct = 40;
    let nextTemp = 240;

    if (furnace.progressPercentage < 25) {
      nextStage = "Secagem e Desidratação";
      nextStatus = "drying";
      nextPct = 40;
      nextTemp = 240;
    } else if (furnace.progressPercentage < 55) {
      nextStage = "Carbonização e Pirólise Ativa";
      nextStatus = "carbonization";
      nextPct = 70;
      nextTemp = 470;
    } else if (furnace.progressPercentage < 85) {
      nextStage = "Resfriamento e Vedação";
      nextStatus = "cooling";
      nextPct = 90;
      nextTemp = 140;
    } else {
      nextStage = "Concluído / Pronto para Descarga";
      nextStatus = "finished";
      nextPct = 100;
      nextTemp = 36;
    }

    updateFurnace(furnace.id, {
      status: nextStatus,
      currentStage: nextStage,
      progressPercentage: nextPct,
      currentTemperature: nextTemp,
    });

    if (lot) {
      updateLot(lot.id, {
        progressPercentage: nextPct,
        status: nextPct === 100 ? "completed" : "carbonization",
        completedAt: nextPct === 100 ? new Date().toISOString() : undefined,
      });
    }

    showToast(`Forno avançado para ${nextStage} (${nextPct}% concluído).`, "success");
  };

  const handleSetProgress = (newPct: number) => {
    const lot = lots.find((l) => l.id === furnace.currentLotId);
    let stage = furnace.currentStage;
    let status = furnace.status;
    let temp = furnace.currentTemperature ?? 150;

    if (newPct < 25) {
      stage = "Carregamento e Ignição";
      status = "producing";
      temp = 150;
    } else if (newPct < 50) {
      stage = "Secagem e Desidratação";
      status = "drying";
      temp = 240;
    } else if (newPct < 85) {
      stage = "Carbonização e Pirólise Ativa";
      status = "carbonization";
      temp = 470;
    } else if (newPct < 100) {
      stage = "Resfriamento e Vedação";
      status = "cooling";
      temp = 120;
    } else {
      stage = "Concluído / Pronto para Descarga";
      status = "finished";
      temp = 36;
    }

    updateFurnace(furnace.id, {
      progressPercentage: newPct,
      currentStage: stage,
      status,
      currentTemperature: temp,
    });

    if (lot) {
      updateLot(lot.id, {
        progressPercentage: newPct,
        status: newPct === 100 ? "completed" : "carbonization",
        completedAt: newPct === 100 ? new Date().toISOString() : undefined,
      });
    }

    showToast(`Progresso atualizado para ${newPct}%.`, "info");
    setIsProgressModalOpen(false);
  };

  const handleSaveTemperature = (e: React.FormEvent) => {
    e.preventDefault();
    const curr = Number(tempInput);
    const target = Number(targetTempInput);

    updateFurnace(furnace.id, {
      currentTemperature: isNaN(curr) ? furnace.currentTemperature : curr,
      targetTemperature: isNaN(target) ? furnace.targetTemperature : target,
      lastSensorUpdate: new Date().toISOString(),
    });

    showToast(`Parâmetros térmicos atualizados: Atual ${curr}°C | Meta ${target}°C.`, "success");
    setIsTempModalOpen(false);
  };

  const handleFinishBatch = () => {
    if (!confirm(`Finalizar a carbonização do forno ${furnace.name}?`)) return;

    const lot = lots.find((l) => l.id === furnace.currentLotId);
    const now = new Date().toISOString();

    updateFurnace(furnace.id, {
      status: "finished",
      currentStage: "Concluído / Pronto para Descarga",
      progressPercentage: 100,
      currentTemperature: 36,
    });

    if (lot) {
      const yieldPct = 33.5;
      const finalWeight = lot.initialWeightKg * (yieldPct / 100);

      updateLot(lot.id, {
        status: "completed",
        progressPercentage: 100,
        completedAt: now,
        finalWeightKg: finalWeight,
        yieldPercentage: yieldPct,
      });

      addHistory({
        id: `hist_${Date.now()}`,
        furnaceId: furnace.id,
        furnaceName: furnace.name,
        lotId: lot.id,
        lotCode: lot.code,
        startedAt: furnace.operationStartedAt || now,
        completedAt: now,
        totalTimeHours: 72,
        operatorName: furnace.operatorName || "Operador",
        notes: "Processo concluído com sucesso e rendimento otimizado.",
        result: "success",
        createdAt: now,
      });
    }

    showToast(`Batelada do forno ${furnace.name} finalizada com sucesso!`, "success");
  };

  const handleUnloadAndRelease = () => {
    const lot = lots.find((l) => l.id === furnace.currentLotId);
    const now = new Date().toISOString();

    if (lot && lot.status !== "completed") {
      updateLot(lot.id, {
        status: "completed",
        progressPercentage: 100,
        completedAt: now,
        finalWeightKg: lot.initialWeightKg * 0.33,
        yieldPercentage: 33.0,
      });
    }

    updateFurnace(furnace.id, {
      status: "available",
      currentStage: null,
      progressPercentage: 0,
      currentBatchCode: null,
      currentLotId: null,
      currentTemperature: 28,
      totalBatches: (furnace.totalBatches || 0) + 1,
      operationStartedAt: null,
      estimatedCompletionAt: null,
    });

    showToast(`Forno ${furnace.name} descarregado e liberado para nova produção!`, "success");
  };

  const handleToggleMaintenance = () => {
    if (furnace.status === "maintenance") {
      updateFurnace(furnace.id, { status: "available" });
      showToast(`Forno ${furnace.name} liberado de manutenção.`, "success");
    } else {
      if (confirm(`Pausar operação do forno ${furnace.name} e colocá-lo em manutenção?`)) {
        updateFurnace(furnace.id, { status: "maintenance" });
        showToast(`Forno ${furnace.name} em manutenção.`, "warning");
      }
    }
  };

  const handleLinkSensor = () => {
    if (!selectedSensorId) return;
    const sensor = sensors.find((s) => s.id === selectedSensorId);
    if (!sensor) return;

    updateFurnace(furnace.id, {
      sensorIds: [...(furnace.sensorIds || []), selectedSensorId],
      sensorOnline: sensor.status === "active" || furnace.sensorOnline,
    });
    updateSensor(selectedSensorId, { furnaceId: furnace.id });
    setSelectedSensorId("");
    showToast(`Sensor "${sensor.name}" vinculado com sucesso!`, "success");
  };

  const handleUnlinkSensor = (sensorId: string) => {
    const newSensorIds = (furnace.sensorIds || []).filter((sId) => sId !== sensorId);
    updateFurnace(furnace.id, {
      sensorIds: newSensorIds,
      sensorOnline: newSensorIds.length > 0 ? furnace.sensorOnline : false,
    });
    updateSensor(sensorId, { furnaceId: null });
    showToast("Sensor desvinculado.", "info");
  };

  // ── Curva Térmica e Eventos ──

  const tempHistory: (TemperatureReading & { ideal?: number })[] = useMemo(() => {
    const pct = furnace.progressPercentage;
    const currTemp = furnace.currentTemperature ?? 150;

    const basePoints = [
      { time: "0h", temperature: 28, ideal: 30 },
      { time: "12h", temperature: 150, ideal: 140 },
      { time: "24h", temperature: 240, ideal: 230 },
      { time: "36h", temperature: 360, ideal: 350 },
      { time: "48h", temperature: 460, ideal: 450 },
      { time: "60h", temperature: 480, ideal: 460 },
      { time: "72h", temperature: 440, ideal: 420 },
      { time: "84h", temperature: 280, ideal: 260 },
      { time: "96h", temperature: 140, ideal: 130 },
      { time: "108h", temperature: 75, ideal: 70 },
      { time: "120h", temperature: 36, ideal: 35 },
    ];

    if (furnace.status === "available" || pct === 0) {
      return [
        { time: "-4h", temperature: 28, ideal: 28 },
        { time: "-2h", temperature: 27, ideal: 28 },
        { time: "Agora", temperature: currTemp, ideal: 30 },
      ];
    }

    const count = Math.max(2, Math.min(basePoints.length, Math.ceil((pct / 100) * basePoints.length)));
    const sliced = basePoints.slice(0, count);
    sliced[sliced.length - 1] = {
      ...sliced[sliced.length - 1],
      time: "Agora",
      temperature: currTemp,
      ideal: basePoints[count - 1]?.ideal ?? 450,
    };
    return sliced;
  }, [furnace.progressPercentage, furnace.currentTemperature, furnace.status]);

  const timelineEvents = useMemo(() => {
    const events: { id: string; title: string; description: string; time: string; status: "completed" | "active" | "pending" }[] = [];
    const started = furnace.operationStartedAt
      ? new Date(furnace.operationStartedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : "08:00";

    if (furnace.status === "available") {
      events.push({
        id: "ev-0",
        title: "Forno Disponível",
        description: "Aguardando carregamento de novo lote de madeira.",
        time: "Pronto",
        status: "completed",
      });
      return events;
    }

    events.push({
      id: "ev-1",
      title: "Início do Ciclo e Ignição",
      description: `Lote ${furnace.currentBatchCode || "LOT-01"} abastecido. Queima iniciada.`,
      time: started,
      status: "completed",
    });

    if (furnace.progressPercentage >= 25) {
      events.push({
        id: "ev-2",
        title: "Fase de Secagem Concluída",
        description: "Umidade superficial e livre expelida com sucesso.",
        time: "+18h",
        status: "completed",
      });
    }

    if (furnace.progressPercentage >= 65) {
      events.push({
        id: "ev-3",
        title: "Pico Exotérmico de Pirólise",
        description: "Temperatura estabilizada acima de 450°C. Fumaça translúcida/azul.",
        time: "+48h",
        status: "completed",
      });
    }

    if (furnace.progressPercentage >= 85) {
      events.push({
        id: "ev-4",
        title: "Vedações Seladas (Resfriamento)",
        description: "Tatu e entradas de ar vedadas com barro para extinção do fogo.",
        time: "+72h",
        status: furnace.progressPercentage >= 100 ? "completed" : "active",
      });
    }

    if (furnace.progressPercentage >= 100) {
      events.push({
        id: "ev-5",
        title: "Batelada Pronta para Descarga",
        description: "Temperatura interna normalizada. Carvão pronto para expedição.",
        time: "Concluído",
        status: "completed",
      });
    } else {
      events.push({
        id: "ev-next",
        title: `Etapa Atual: ${furnace.currentStage || "Em Operação"}`,
        description: `Progresso atual em ${furnace.progressPercentage}% com meta de ${furnace.targetTemperature || 450}°C.`,
        time: "Em curso",
        status: "active",
      });
    }

    return events;
  }, [furnace]);

  const isOperating = ["producing", "drying", "carbonization", "cooling", "loading"].includes(furnace.status);

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Back nav */}
      <div className="flex items-center justify-between">
        <Link
          href="/fornos"
          className="inline-flex items-center gap-1.5 text-sm text-texto-secundario hover:text-texto transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Fornos
        </Link>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsMaintenanceModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-texto transition-all cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5 text-ambar" />
            Apontar Manutenção
          </button>
          <button
            onClick={() => setIsTempModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-texto transition-all cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5 text-ambar" />
            Ajustar Setpoint
          </button>
          <button
            onClick={() => setIsProgressModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-texto transition-all cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-brasa" />
            Ajuste de Progresso ({furnace.progressPercentage}%)
          </button>
        </div>
      </div>

      {/* Alerta Crítico de Fuga Térmica */}
      {(furnace.currentTemperature ?? 0) >= 550 && (
        <div className="p-4 rounded-2xl bg-red-600/15 border border-red-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-red-400">
                ALERTA CRÍTICO: Risco Iminente de Fuga Térmica ({furnace.currentTemperature}°C)
              </h3>
              <p className="text-xs text-texto-secundario">
                A temperatura ultrapassou 550°C. Há risco de autocombustão do carvão ou explosão por gases de pirólise.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              updateFurnace(furnace.id, {
                status: "cooling",
                currentStage: "Abafamento de Emergência / Contenção Térmica",
                targetTemperature: 50,
              });
              showToast("Protocolo de abafamento acionado com sucesso!", "warning");
            }}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            Executar Abafamento Imediato
          </button>
        </div>
      )}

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
                  statusStyle.bg,
                  statusStyle.text
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    statusStyle.dot,
                    isOperating && "animate-pulse"
                  )}
                />
                {FURNACE_STATUS_LABELS[furnace.status]}
              </span>
            </div>
            <p className="text-sm text-texto-secundario mt-0.5">
              {furnace.code} • {furnace.location} • Modelo {furnace.model || "Alvenaria"}
            </p>
          </div>
        </div>

        {/* Sensor status badge */}
        <div
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold self-start",
            furnace.sensorOnline
              ? "bg-verde-ambiental/10 border-verde-ambiental/20 text-verde-ambiental"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          )}
        >
          {furnace.sensorOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          {furnace.sensorOnline ? "Telemetria Online" : "Sem Sensor Conectado"}
        </div>
      </div>

      {/* ── PAINEL DE CONTROLE DE OPERAÇÃO (CENTRAL DE COMANDO) ── */}
      <div className="bg-superficie rounded-3xl border border-madeira/70 p-6 lg:p-7 shadow-xl flex flex-col gap-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-madeira/40 pb-4">
          <div>
            <h2 className="text-lg font-bold text-texto flex items-center gap-2">
              <Activity className="w-5 h-5 text-brasa" />
              Central de Comando Operacional
            </h2>
            <p className="text-xs text-texto-secundario mt-0.5">
              Gerencie a curva de queima, transição de etapas e monitoramento do ciclo.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {furnace.status === "available" && (
              <button
                onClick={() => setIsStartModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-verde-ambiental text-white font-bold text-xs shadow-lg shadow-verde-ambiental/20 hover:bg-verde-ambiental/90 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Iniciar Batelada
              </button>
            )}

            {isOperating && (
              <>
                <button
                  onClick={handleAdvanceStage}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo font-bold text-xs shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
                >
                  <FastForward className="w-4 h-4" />
                  Avançar Etapa ({furnace.progressPercentage}%)
                </button>

                <button
                  onClick={handleFinishBatch}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-verde-ambiental/15 border border-verde-ambiental/30 text-verde-ambiental font-bold text-xs hover:bg-verde-ambiental/25 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Finalizar Ciclo
                </button>

                <button
                  onClick={handleToggleMaintenance}
                  className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-superficie-elevada border border-madeira/50 text-texto-secundario hover:text-ambar font-semibold text-xs transition-all cursor-pointer"
                  title="Pausar forno para manutenção"
                >
                  <StopCircle className="w-4 h-4" />
                  Pausar
                </button>
              </>
            )}

            {furnace.status === "finished" && (
              <button
                onClick={handleUnloadAndRelease}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-verde-ambiental text-white font-bold text-xs shadow-lg hover:bg-verde-ambiental/90 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Descarregar Carvão e Liberar Forno
              </button>
            )}

            {furnace.status === "maintenance" && (
              <button
                onClick={handleToggleMaintenance}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500 text-white font-bold text-xs shadow-lg hover:bg-blue-600 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Liberar de Manutenção
              </button>
            )}
          </div>
        </div>

        {/* ── Stepper das 4 Fases Industriais ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {CARBONIZATION_STAGES.map((st) => {
            const isCurrent =
              (st.key === "loading" && furnace.progressPercentage <= 20 && isOperating) ||
              (st.key === "drying" && furnace.progressPercentage > 20 && furnace.progressPercentage <= 45) ||
              (st.key === "carbonization" && furnace.progressPercentage > 45 && furnace.progressPercentage <= 80) ||
              (st.key === "cooling" && furnace.progressPercentage > 80 && furnace.progressPercentage < 100) ||
              (st.key === "finished" && furnace.progressPercentage === 100);

            const isPassed = furnace.progressPercentage >= st.progress;

            return (
              <div
                key={st.key}
                className={cn(
                  "p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-2",
                  isCurrent
                    ? "bg-superficie-elevada border-brasa shadow-md shadow-brasa/10"
                    : isPassed
                    ? "bg-superficie border-verde-ambiental/40 opacity-80"
                    : "bg-superficie/50 border-madeira/40 opacity-50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-texto-secundario">
                    Etapa {st.index}
                  </span>
                  {isPassed && !isCurrent ? (
                    <span className="text-[10px] font-bold text-verde-ambiental bg-verde-ambiental/10 px-1.5 py-0.5 rounded">
                      ✓ Feito
                    </span>
                  ) : isCurrent ? (
                    <span className="text-[10px] font-bold text-brasa bg-brasa/15 px-1.5 py-0.5 rounded animate-pulse">
                      Em Curso
                    </span>
                  ) : (
                    <span className="text-[10px] text-texto-secundario">~{st.progress}%</span>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-bold text-texto line-clamp-1">{st.name}</h4>
                  <p className="text-[10px] text-texto-secundario mt-0.5 line-clamp-2">{st.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-madeira/30 text-[11px]">
                  <span className="text-texto-secundario">Meta:</span>
                  <span className="font-bold text-texto">{st.temp}°C</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Barra de Progresso Real */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-texto">
              Progresso Geral da Batelada:{" "}
              <strong className="text-brasa">{furnace.progressPercentage}%</strong> (
              {furnace.currentStage || "Aguardando Início"})
            </span>
            <span className="text-xs text-texto-secundario">
              Temperatura: {furnace.currentTemperature ?? 28}°C / Meta {furnace.targetTemperature ?? 450}°C
            </span>
          </div>
          <ProgressBar value={furnace.progressPercentage} />
        </div>
      </div>

      {/* Key metrics row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Temperatura Interna",
            value: furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—",
            sub: furnace.targetTemperature ? `Setpoint: ${furnace.targetTemperature}°C` : undefined,
            icon: <Thermometer className="w-4 h-4 text-brasa" />,
          },
          {
            label: "Progresso do Ciclo",
            value: `${furnace.progressPercentage}%`,
            sub: furnace.currentStage ?? "Livre",
            icon: <Clock className="w-4 h-4 text-ambar" />,
          },
          {
            label: "Operador Responsável",
            value: furnace.operatorName ?? "Não atribuído",
            icon: <User className="w-4 h-4 text-texto-secundario" />,
          },
          {
            label: "Lote de Madeira",
            value: furnace.currentBatchCode ?? "Nenhum lote ativo",
            icon: <Box className="w-4 h-4 text-texto-secundario" />,
          },
        ].map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className="flex flex-col gap-2 bg-superficie rounded-2xl border border-madeira/50 p-5 shadow-sm"
          >
            <div className="flex items-center gap-2">
              {metric.icon}
              <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">
                {metric.label}
              </span>
            </div>
            <span className="text-xl font-bold text-texto">{metric.value}</span>
            {metric.sub && <span className="text-xs text-texto-secundario">{metric.sub}</span>}
          </motion.div>
        ))}
      </div>

      {/* Charts and Timeline row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Temperature chart */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
                Curva Térmica da Batelada
              </h3>
              <p className="text-xs text-texto-secundario mt-0.5">
                Evolução real dos termopares acoplados vs meta térmica ({furnace.targetTemperature || 450}°C).
              </p>
            </div>
            <span className="text-sm font-bold text-brasa">
              {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "28°C"}
            </span>
          </div>
          <TemperatureChart data={tempHistory} targetTemperature={furnace.targetTemperature || 450} />
        </div>

        {/* Events timeline */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
            Linha do Tempo de Eventos
          </h3>
          <Timeline events={timelineEvents} />
        </div>
      </div>

      {/* Info section */}
      <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 shadow-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
          Ficha Técnica do Forno
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8">
          {[
            { label: "Código de Identificação", value: furnace.code },
            { label: "Modelo Construtivo", value: furnace.model || "Alvenaria Tradicional" },
            { label: "Tipo Estrutural", value: furnace.type || "Alvenaria" },
            { label: "Unidade Fabril", value: furnace.unitName },
            { label: "Setor / Bateria", value: furnace.location },
            { label: "Capacidade Volumétrica", value: `${(furnace.capacityKg / 1000).toLocaleString("pt-BR")} t` },
            { label: "Total de Bateladas Produzidas", value: (furnace.totalBatches || 0).toString() },
            { label: "Data de Cadastro", value: new Date(furnace.createdAt).toLocaleDateString("pt-BR") },
            {
              label: "Início do Ciclo Atual",
              value: furnace.operationStartedAt ? new Date(furnace.operationStartedAt).toLocaleString("pt-BR") : "—",
            },
          ].map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <span className="text-[11px] text-texto-secundario font-medium">{item.label}</span>
              <span className="text-sm font-semibold text-texto">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── CONTROLES DE DAMPERS E CHECKLIST DE SEGURANÇA OPERACIONAL ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <FurnaceValveControls
          furnaceId={furnace.id}
          furnaceName={furnace.name}
          currentTemp={furnace.currentTemperature ?? 28}
          onSmotherTriggered={() => {
            updateFurnace(furnace.id, {
              status: "cooling",
              currentStage: "Abafamento de Emergência / Contenção Térmica",
              targetTemperature: 50,
            });
          }}
        />
        <FurnaceSafetyChecklist
          furnaceId={furnace.id}
          furnaceName={furnace.name}
        />
      </div>

      {/* Sensors section */}
      <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
              Sensores IoT / Termopares Vinculados
            </h3>
            <p className="text-xs text-texto-secundario mt-0.5">
              Instrumentação de monitoramento de temperatura e pressão na câmara de carbonização.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedSensorId}
              onChange={(e) => setSelectedSensorId(e.target.value)}
              className="bg-superficie-elevada border border-madeira/50 rounded-lg px-3 py-1.5 text-xs text-texto focus:border-brasa focus:outline-none"
            >
              <option value="">— Selecionar Sensor Disponível —</option>
              {availableSensors.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}) - {s.type}
                </option>
              ))}
            </select>
            <button
              onClick={handleLinkSensor}
              disabled={!selectedSensorId}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Vincular
            </button>
          </div>
        </div>

        {linkedSensors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {linkedSensors.map((sensor) => (
              <div
                key={sensor.id}
                className="flex items-center justify-between p-4 rounded-xl border border-madeira/30 bg-superficie-elevada shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-superficie border border-madeira/50 text-brasa">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-texto">{sensor.name}</p>
                    <p className="text-xs text-texto-secundario">
                      {sensor.type} • Código: {sensor.code} • Leitura:{" "}
                      {sensor.lastReading !== undefined ? `${sensor.lastReading}°C` : "Normal"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleUnlinkSensor(sensor.id)}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-texto-secundario hover:text-red-400 transition-colors cursor-pointer"
                  title="Desvincular sensor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-texto-secundario bg-superficie-elevada/40 rounded-xl border border-madeira/30">
            Nenhum sensor vinculado diretamente. O forno utiliza a média da bateria.
          </div>
        )}
      </div>

      {/* ── MODAL INICIAR BATELADA ── */}
      <AnimatePresence>
        {isStartModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <h3 className="text-lg font-bold text-texto">Iniciar Carbonização no Forno {furnace.name}</h3>
              <p className="text-xs text-texto-secundario">
                Selecione a carga de madeira e defina o operador responsável.
              </p>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Lote de Madeira Disponível *
                  </label>
                  <select
                    value={selectedLotId}
                    onChange={(e) => setSelectedLotId(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  >
                    <option value="">— Selecione um lote —</option>
                    {availableLots.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.code} ({l.woodType}) - {(l.initialWeightKg / 1000).toFixed(1)}t
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Operador Responsável
                  </label>
                  <input
                    type="text"
                    value={operatorInput}
                    onChange={(e) => setOperatorInput(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Meta de Temperatura (°C)
                  </label>
                  <input
                    type="number"
                    value={targetTempInput}
                    onChange={(e) => setTargetTempInput(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsStartModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleStartBatch}
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-verde-ambiental text-white hover:bg-verde-ambiental/90 shadow-md cursor-pointer"
                >
                  Iniciar Batelada
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL AJUSTAR SETPOINT TÉRMICO ── */}
      <AnimatePresence>
        {isTempModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <h3 className="text-lg font-bold text-texto">Ajuste de Temperatura e Setpoint</h3>
              <p className="text-xs text-texto-secundario">
                Calibre a leitura do termopar e ajuste a meta térmica do ciclo.
              </p>

              <form onSubmit={handleSaveTemperature} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Temperatura Atual Registrada (°C)
                  </label>
                  <input
                    type="number"
                    value={tempInput}
                    onChange={(e) => setTempInput(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Meta de Temperatura Desejada (°C)
                  </label>
                  <input
                    type="number"
                    value={targetTempInput}
                    onChange={(e) => setTargetTempInput(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto focus:border-brasa focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setIsTempModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md cursor-pointer"
                  >
                    Salvar Parâmetros
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL AJUSTE FINO DE PROGRESSO ── */}
      <AnimatePresence>
        {isProgressModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4"
            >
              <h3 className="text-lg font-bold text-texto">Ajuste de Progresso da Batelada</h3>
              <p className="text-xs text-texto-secundario">
                Defina manualmente o estágio de carbonização do forno.
              </p>

              <div className="space-y-4">
                <div className="text-center">
                  <span className="text-3xl font-black text-brasa">{progressSlider}%</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={progressSlider}
                  onChange={(e) => setProgressSlider(Number(e.target.value))}
                  className="w-full accent-brasa cursor-pointer"
                />

                <div className="grid grid-cols-4 gap-2">
                  {[25, 50, 75, 100].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setProgressSlider(val)}
                      className="py-1.5 text-xs font-bold rounded-lg bg-superficie-elevada hover:bg-madeira/30 text-texto transition-colors cursor-pointer"
                    >
                      {val}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsProgressModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => handleSetProgress(progressSlider)}
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md cursor-pointer"
                >
                  Aplicar Progresso
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL APONTAMENTO DE MANUTENÇÃO PREVENTIVA ── */}
      <FurnaceMaintenanceModal
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        furnaceId={furnace.id}
        furnaceName={furnace.name}
        onSuccess={() => {
          showToast(`Histórico de manutenção atualizado para o forno ${furnace.name}.`, "info");
        }}
      />
    </div>
  );
}
