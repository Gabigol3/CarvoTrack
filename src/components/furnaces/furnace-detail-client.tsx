"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { canManageFurnaces } from "@/lib/permissions";
import { deleteFurnaceAction } from "@/actions/furnaces";
import { validateFurnaceLotCapacity, estimatePeakTemperatureForDays } from "@/lib/furnace-validation";
import {
  ArrowLeft,
  Flame,
  Thermometer,
  Clock,
  User,
  Wifi,
  WifiOff,
  Boxes,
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
  Wrench,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  Scale,
  Droplets,
  ExternalLink,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Timeline } from "@/components/shared/timeline";
import { useData } from "@/contexts/data-context";
import { showToast } from "@/lib/toast";
import { ModernSelect } from "@/components/shared/modern-select";

import {
  Furnace,
  FURNACE_STATUS_LABELS,
  FURNACE_STATUS_COLORS,
  TemperatureReading,
} from "@/types/furnace";
import { TemperatureChart } from "@/components/furnaces/temperature-chart";
import { FurnaceValveControls } from "@/components/furnaces/furnace-valve-controls";
import { FurnaceSafetyChecklist } from "@/components/furnaces/furnace-safety-checklist";
import { FurnaceMaintenanceModal } from "@/components/furnaces/furnace-maintenance-modal";
import { motion, AnimatePresence } from "framer-motion";
import { calculateNextPyrolysisStage } from "@/domain/pyrolysis";

type ActiveTab = "overview" | "telemetry" | "maintenance";

export function FurnaceDetailClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    furnaces,
    lots,
    sensors,
    updateFurnace,
    deleteFurnace,
    updateLot,
    updateSensor,
    addHistory,
    isHydrated,
  } = useData();

  const router = useRouter();
  const { user } = useAuth();
  const canDelete = canManageFurnaces(user?.role);
  const [isDeleting, setIsDeleting] = useState(false);

  const furnace = furnaces.find((f) => f.id === id);

  // Tab ativa
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");

  // Modais
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);
  const [isTempModalOpen, setIsTempModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);

  // Form states
  const [selectedLotId, setSelectedLotId] = useState("");
  const [burnDays, setBurnDays] = useState(3);
  const [selectedSensorId, setSelectedSensorId] = useState("");
  const [tempInput, setTempInput] = useState(
    furnace?.currentTemperature ? String(furnace.currentTemperature) : "450"
  );
  const [targetTempInput, setTargetTempInput] = useState(
    furnace?.targetTemperature ? String(furnace.targetTemperature) : "450"
  );

  // Lote vinculado ao forno
  const lot = useMemo(() => {
    if (!furnace?.currentLotId) return null;
    return lots.find((l) => l.id === furnace.currentLotId) ?? null;
  }, [furnace?.currentLotId, lots]);

  // Lotes disponíveis para iniciar nova batelada
  const availableLots = useMemo(
    () => lots.filter((l) => l.status === "available"),
    [lots]
  );

  // Sensores vinculados e disponíveis
  const linkedSensors = useMemo(() => {
    if (!furnace?.sensorIds) return [];
    return sensors.filter((s) => furnace.sensorIds?.includes(s.id));
  }, [furnace?.sensorIds, sensors]);

  const availableSensors = useMemo(() => {
    return sensors.filter(
      (s) => !furnace?.sensorIds?.includes(s.id) && (!s.furnaceId || s.furnaceId === furnace?.id)
    );
  }, [sensors, furnace?.sensorIds, furnace?.id]);

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brasa border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-texto-secundario">Carregando dados do forno...</p>
        </div>
      </div>
    );
  }

  if (!furnace) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
        <div className="w-16 h-16 rounded-3xl bg-superficie border border-madeira/50 flex items-center justify-center text-texto-secundario">
          <Flame className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-texto">Forno não encontrado</h2>
        <p className="text-sm text-texto-secundario max-w-md">
          O forno solicitado não foi localizado na planta industrial ativa.
        </p>
        <Link
          href="/fornos"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold shadow-md hover:bg-brasa/90 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Lista de Fornos
        </Link>
      </div>
    );
  }

  const statusStyle = FURNACE_STATUS_COLORS[furnace.status];
  const isOperating = ["producing", "drying", "carbonization", "cooling", "loading"].includes(
    furnace.status
  );

  // Ações Operacionais
  const selectedLotCapacityCheck = useMemo(() => {
    if (!selectedLotId) return { valid: true };
    const selectedLot = lots.find((l) => l.id === selectedLotId);
    if (!selectedLot) return { valid: true };
    return validateFurnaceLotCapacity(furnace.capacityKg, selectedLot.initialWeightKg);
  }, [selectedLotId, lots, furnace.capacityKg]);

  const handleStartBatch = () => {
    if (!selectedLotId) return;
    const selectedLot = lots.find((l) => l.id === selectedLotId);
    if (!selectedLot) return;

    const check = validateFurnaceLotCapacity(furnace.capacityKg, selectedLot.initialWeightKg);
    if (!check.valid) {
      showToast(check.message || "O lote excede a capacidade máxima do forno.", "error");
      return;
    }

    const now = new Date().toISOString();
    const safeDays = Math.max(1, Math.min(15, Number(burnDays) || 3));
    const thermal = estimatePeakTemperatureForDays(safeDays, furnace.maxTemperature);

    updateFurnace(furnace.id, {
      status: "loading",
      currentBatchCode: selectedLot.code,
      currentLotId: selectedLot.id,
      currentStage: "Carregamento e Ignição",
      progressPercentage: 15,
      currentTemperature: 150,
      targetTemperature: Math.min(thermal.maxTemp, 450),
      operationStartedAt: now,
      estimatedCompletionAt: new Date(Date.now() + safeDays * 24 * 3600 * 1000).toISOString(),
      operatorName: "Operador de Turno",
    });

    updateLot(selectedLot.id, {
      status: "carbonization",
      furnaceId: furnace.id,
      furnaceName: furnace.name,
      startedAt: now,
      progressPercentage: 15,
    });

    showToast(`Batelada iniciada no forno ${furnace.name} com lote ${selectedLot.code}!`, "success", {
      title: "Forno Iniciado",
      notifyCenter: true,
      category: "forno",
      href: `/fornos/${furnace.id}`,
    });
    setIsStartModalOpen(false);
    setSelectedLotId("");
  };

  const handleAdvanceStage = () => {
    const {
      nextStage,
      nextStatus,
      nextProgressPercentage: nextPct,
      nextTargetTemperature: nextTemp,
    } = calculateNextPyrolysisStage(furnace.progressPercentage);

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

    showToast(`Etapa avançada para: ${nextStage} (${nextPct}%)`, "success");
  };

  const handleFinishBatch = () => {
    if (!confirm(`Deseja concluir a carbonização do forno ${furnace.name}?`)) return;

    const now = new Date().toISOString();

    updateFurnace(furnace.id, {
      status: "finished",
      currentStage: "Concluído / Resfriado para Descarga",
      progressPercentage: 100,
      currentTemperature: 36,
    });

    if (lot) {
      const yieldPct = 33.2;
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
        notes: "Ciclo concluído com sucesso.",
        result: "success",
        createdAt: now,
      });
    }

    showToast(`Batelada do forno ${furnace.name} concluída com sucesso!`, "success");
  };

  const handleUnloadAndRelease = () => {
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

  const handleDeleteFurnace = async () => {
    if (!furnace) return;
    if (!confirm(`Atenção: Deseja realmente excluir permanentemente o forno ${furnace.name} (${furnace.code})? Esta ação é irreversível.`)) return;

    try {
      setIsDeleting(true);
      const res = await deleteFurnaceAction(furnace.id);
      if (res.success) {
        deleteFurnace(furnace.id);
        showToast(`Forno ${furnace.name} excluído com sucesso.`, "success");
        router.push("/fornos");
      } else {
        showToast(res.error || "Não foi possível excluir o forno.", "error");
      }
    } catch {
      showToast("Erro ao processar exclusão do forno.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleMaintenance = () => {
    if (furnace.status === "maintenance") {
      updateFurnace(furnace.id, { status: "available" });
      showToast(`Forno ${furnace.name} liberado de manutenção.`, "success", {
        title: "Forno Liberado",
        notifyCenter: true,
        category: "forno",
        href: `/fornos/${furnace.id}`,
      });
    } else {
      if (confirm(`Pausar operação do forno ${furnace.name} e colocá-lo em manutenção preventiva?`)) {
        updateFurnace(furnace.id, { status: "maintenance" });
        showToast(`Forno ${furnace.name} colocado em manutenção.`, "warning", {
          title: "Forno em Manutenção",
          notifyCenter: true,
          category: "manutencao",
          href: `/fornos/${furnace.id}`,
        });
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

  // Histórico Térmico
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

  // Linha do Tempo da Operação
  const timelineEvents = useMemo(() => {
    const events: { id: string; title: string; description: string; time: string; status: "completed" | "active" | "pending" }[] = [];
    const started = furnace.operationStartedAt
      ? new Date(furnace.operationStartedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : "08:00";

    if (furnace.status === "available") {
      events.push({
        id: "ev-0",
        title: "Forno Disponível",
        description: "Aguardando carregamento de novo lote de madeira no pátio.",
        time: "Pronto",
        status: "completed",
      });
      return events;
    }

    events.push({
      id: "ev-1",
      title: "Início do Ciclo e Ignição",
      description: `Lote ${furnace.currentBatchCode || "LOT-01"} abastecido. Ignição inicial realizada.`,
      time: started,
      status: "completed",
    });

    if (furnace.progressPercentage >= 25) {
      events.push({
        id: "ev-2",
        title: "Fase de Secagem Concluída",
        description: "Evaporação de água livre concluída (fumaça branca límpida).",
        time: "+18h",
        status: "completed",
      });
    }

    if (furnace.progressPercentage >= 65) {
      events.push({
        id: "ev-3",
        title: "Reação Exotérmica de Pirólise",
        description: "Autossustentação térmica atingida (450°C a 500°C).",
        time: "+42h",
        status: "completed",
      });
    }

    if (furnace.progressPercentage >= 90) {
      events.push({
        id: "ev-4",
        title: "Resfriamento e Vedação Estanque",
        description: "Dampers fechados com barro vedado para evitar reignição.",
        time: "+68h",
        status: "completed",
      });
    }

    if (furnace.status === "finished") {
      events.push({
        id: "ev-5",
        title: "Batelada Concluída",
        description: "Câmara fria (< 40°C), pronta para descarga e pesagem.",
        time: "Finalizado",
        status: "completed",
      });
    } else {
      events.push({
        id: "ev-current",
        title: `Etapa Atual: ${furnace.currentStage || "Em Operação"}`,
        description: `Progresso térmico em ${furnace.progressPercentage}% com meta de ${furnace.targetTemperature || 450}°C.`,
        time: "Em curso",
        status: "active",
      });
    }

    return events;
  }, [furnace]);

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* ── BREADCRUMB & VOLTAR ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-madeira/40 pb-3">
        <div className="flex items-center gap-2 text-xs text-texto-secundario">
          <Link
            href="/fornos"
            className="flex items-center gap-1.5 hover:text-texto transition-colors font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Fornos
          </Link>
          <span>/</span>
          <span className="text-texto font-bold">{furnace.code}</span>
        </div>

        {/* Link para Monitoramento CORE */}
        <Link
          href="/monitoramento"
          className="inline-flex items-center gap-1.5 text-xs text-brasa hover:text-brasa/80 font-bold transition-colors"
          title="Supervisão completa de telemetria no Monitoramento CORE"
        >
          <Activity className="w-3.5 h-3.5" />
          Supervisionar no Monitoramento CORE
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* ── HEADER PRINCIPAL DO FORNO (LIMPO & ELEGANTE) ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-superficie rounded-2xl border border-madeira/60 p-5 lg:p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-superficie-elevada border border-madeira/50">
            <Flame className="w-7 h-7 text-brasa" />
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-texto tracking-tight">
                {furnace.name}
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border",
                  statusStyle.bg,
                  statusStyle.text,
                  "border-current/20"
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

              {furnace.sensorOnline ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-verde-ambiental/10 border border-verde-ambiental/20 text-verde-ambiental text-[11px] font-semibold">
                  <Wifi className="w-3 h-3" /> Telemetria Online
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-superficie-elevada border border-madeira/40 text-texto-secundario text-[11px] font-semibold">
                  <WifiOff className="w-3 h-3" /> Sem Sensor Online
                </span>
              )}
            </div>

            <p className="text-xs text-texto-secundario mt-1">
              Código: <strong className="text-texto">{furnace.code}</strong> • Localização:{" "}
              <strong className="text-texto">{furnace.location || "Unidade Matriz"}</strong> • Modelo:{" "}
              <strong className="text-texto">{furnace.model}</strong> ({furnace.type})
            </p>
          </div>
        </div>

        {/* Ações Rápidas Contextuais */}
        <div className="flex items-center gap-2 flex-wrap pt-2 lg:pt-0 border-t lg:border-t-0 border-madeira/30">
          {furnace.status === "available" && (
            <button
              onClick={() => setIsStartModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-verde-ambiental text-white font-bold text-xs shadow-md hover:bg-verde-ambiental/90 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Iniciar Carbonização
            </button>
          )}

          {isOperating && (
            <>
              <button
                onClick={handleAdvanceStage}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brasa text-carvao-profundo font-bold text-xs shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                Avançar Etapa ({furnace.progressPercentage}%)
              </button>
              <button
                onClick={handleFinishBatch}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-verde-ambiental transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Finalizar Ciclo
              </button>
            </>
          )}

          {furnace.status === "finished" && (
            <button
              onClick={handleUnloadAndRelease}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-verde-ambiental text-white font-bold text-xs shadow-md hover:bg-verde-ambiental/90 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Descarregar e Liberar Forno
            </button>
          )}

          <button
            onClick={handleToggleMaintenance}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-amber-400 transition-all cursor-pointer"
            title="Pausar forno para manutenção preventiva"
          >
            <StopCircle className="w-3.5 h-3.5" />
            {furnace.status === "maintenance" ? "Liberar Forno" : "Manutenção"}
          </button>

          {canDelete && (
            <button
              onClick={handleDeleteFurnace}
              disabled={isDeleting}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 text-xs font-semibold text-red-400 transition-all cursor-pointer disabled:opacity-50"
              title="Excluir forno permanentemente (Privilégio Administrativo)"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isDeleting ? "Excluindo..." : "Excluir Forno"}
            </button>
          )}
        </div>
      </div>

      {/* ── 4 CARDS PRINCIPAIS: RESUMO DO FORNO E LOTE ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Temperatura */}
        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <span className="text-[10px] uppercase font-bold text-texto-secundario tracking-wider flex items-center justify-between">
            Temperatura Atual
            <Thermometer className="w-3.5 h-3.5 text-brasa" />
          </span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-2xl font-black text-texto">
              {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—"}
            </span>
            {furnace.targetTemperature && (
              <span className="text-xs text-texto-secundario">/ Alvo {furnace.targetTemperature}°C</span>
            )}
          </div>
          <span className="text-[11px] text-texto-secundario mt-1">
            {furnace.status === "cooling" ? "Em resfriamento controlado" : "Faixa operacional nominal"}
          </span>
        </div>

        {/* Card 2: Lote Vinculado */}
        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <span className="text-[10px] uppercase font-bold text-texto-secundario tracking-wider flex items-center justify-between">
            Lote em Processamento
            <Boxes className="w-3.5 h-3.5 text-amber-400" />
          </span>
          <div className="mt-2 truncate">
            <strong className="text-xl font-black text-texto truncate block">
              {furnace.currentBatchCode || "Nenhum Lote"}
            </strong>
          </div>
          <span className="text-[11px] text-texto-secundario mt-1 truncate">
            {lot ? `${lot.woodType} • ${lot.volumeM3}m³` : "Forno livre para abastecimento"}
          </span>
        </div>

        {/* Card 3: Progresso do Ciclo */}
        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <span className="text-[10px] uppercase font-bold text-texto-secundario tracking-wider flex items-center justify-between">
            Progresso do Ciclo
            <Clock className="w-3.5 h-3.5 text-verde-ambiental" />
          </span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-2xl font-black text-texto">{furnace.progressPercentage}%</span>
            <span className="text-xs text-texto-secundario">concluído</span>
          </div>
          <div className="mt-1.5">
            <ProgressBar value={furnace.progressPercentage} />
          </div>
        </div>

        {/* Card 4: Capacidade do Ativo */}
        <div className="flex flex-col p-4 rounded-2xl bg-superficie border border-madeira/50">
          <span className="text-[10px] uppercase font-bold text-texto-secundario tracking-wider flex items-center justify-between">
            Capacidade Nominal
            <Scale className="w-3.5 h-3.5 text-sky-400" />
          </span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-2xl font-black text-texto">
              {(furnace.capacityKg / 1000).toFixed(1)}
            </span>
            <span className="text-xs text-texto-secundario">toneladas / carga</span>
          </div>
          <span className="text-[11px] text-texto-secundario mt-1">
            {furnace.totalBatches || 0} bateladas realizadas no total
          </span>
        </div>
      </div>

      {/* ── NAVEGAÇÃO POR ABAS (TABS) ── */}
      <div className="flex items-center gap-2 border-b border-madeira/40 pb-2">
        <button
          onClick={() => setActiveTab("overview")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "overview"
              ? "bg-superficie-elevada border border-madeira text-brasa shadow-sm"
              : "text-texto-secundario hover:text-texto hover:bg-superficie"
          )}
        >
          <Info className="w-3.5 h-3.5" />
          Visão Geral & Lote
        </button>

        <button
          onClick={() => setActiveTab("telemetry")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "telemetry"
              ? "bg-superficie-elevada border border-madeira text-brasa shadow-sm"
              : "text-texto-secundario hover:text-texto hover:bg-superficie"
          )}
        >
          <Activity className="w-3.5 h-3.5" />
          Curva Térmica & Sensores
        </button>

        <button
          onClick={() => setActiveTab("maintenance")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "maintenance"
              ? "bg-superficie-elevada border border-madeira text-brasa shadow-sm"
              : "text-texto-secundario hover:text-texto hover:bg-superficie"
          )}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Segurança & Manutenção (NR-12)
        </button>
      </div>

      {/* ── CONTEÚDO DAS ABAS ── */}
      {activeTab === "overview" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Grid de 2 colunas: Ficha do Forno vs Ficha do Lote */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Coluna 1: Especificações do Forno */}
            <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <h3 className="text-sm font-bold text-texto flex items-center gap-2">
                  <Flame className="w-4 h-4 text-brasa" />
                  Ficha Técnica do Ativo
                </h3>
                <span className="text-[11px] text-texto-secundario">ID: {furnace.id}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-texto-secundario block font-medium">Nome / Identificação</span>
                  <strong className="text-texto text-sm">{furnace.name}</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Código Operacional</span>
                  <strong className="text-texto text-sm">{furnace.code}</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Capacidade Nominal</span>
                  <strong className="text-texto">{(furnace.capacityKg / 1000).toFixed(1)} toneladas</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Modelo Construtivo</span>
                  <strong className="text-texto">{furnace.model}</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Estrutura / Material</span>
                  <strong className="text-texto">{furnace.type}</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Unidade Fabril</span>
                  <strong className="text-texto">{furnace.location || "Unidade Matriz"}</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Bateladas Totais</span>
                  <strong className="text-texto">{furnace.totalBatches || 0} ciclos concluídos</strong>
                </div>
                <div>
                  <span className="text-texto-secundario block font-medium">Operador Ativo</span>
                  <strong className="text-texto">{furnace.operatorName || "Equipe de Turno"}</strong>
                </div>
              </div>
            </div>

            {/* Coluna 2: Informações do Lote de Madeira */}
            <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <h3 className="text-sm font-bold text-texto flex items-center gap-2">
                  <Boxes className="w-4 h-4 text-amber-400" />
                  Lote de Madeira Associado
                </h3>
                {lot ? (
                  <span className="text-[11px] bg-amber-400/10 text-amber-400 font-bold px-2 py-0.5 rounded">
                    {lot.code}
                  </span>
                ) : (
                  <span className="text-[11px] text-texto-secundario">Sem Lote Ativo</span>
                )}
              </div>

              {lot ? (
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-texto-secundario block font-medium">Tipo de Madeira</span>
                    <strong className="text-texto text-sm">{lot.woodType}</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Origem / Talhão</span>
                    <strong className="text-texto text-sm">{lot.woodOrigin || "Talhão Matriz"}</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Volume de Madeira</span>
                    <strong className="text-texto">{lot.volumeM3} m³</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Peso Inicial</span>
                    <strong className="text-texto">{(lot.initialWeightKg / 1000).toFixed(1)} toneladas</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Umidade na Carga</span>
                    <strong className="text-sky-400">{lot.moisture}%</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Fornecedor / Fazenda</span>
                    <strong className="text-texto">{lot.supplier || "Colheita Própria"}</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Data de Entrada</span>
                    <strong className="text-texto">{lot.entryDate || "Registrada"}</strong>
                  </div>
                  <div>
                    <span className="text-texto-secundario block font-medium">Rendimento Estimado</span>
                    <strong className="text-verde-ambiental font-bold">~33.5% gravimétrico</strong>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center flex flex-col items-center gap-2">
                  <Boxes className="w-8 h-8 text-texto-secundario/40" />
                  <p className="text-xs text-texto-secundario">
                    Nenhum lote de madeira abastecido no momento.
                  </p>
                  <button
                    onClick={() => setIsStartModalOpen(true)}
                    className="mt-2 text-xs font-bold text-brasa hover:underline cursor-pointer"
                  >
                    + Abastecer com Lote Disponível
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Linha do Tempo do Ciclo */}
          <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
              <h3 className="text-sm font-bold text-texto flex items-center gap-2">
                <Clock className="w-4 h-4 text-texto-secundario" />
                Linha do Tempo da Operação Térmica
              </h3>
              <span className="text-xs text-texto-secundario">
                Início:{" "}
                <strong className="text-texto">
                  {furnace.operationStartedAt
                    ? new Date(furnace.operationStartedAt).toLocaleDateString("pt-BR")
                    : "—"}
                </strong>
              </span>
            </div>

            <Timeline events={timelineEvents} />
          </div>
        </motion.div>
      )}

      {activeTab === "telemetry" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Gráfico Térmico */}
          <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
              <div>
                <h3 className="text-sm font-bold text-texto flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-brasa" />
                  Curva Térmica da Queima (Histórico vs. Setpoint)
                </h3>
                <p className="text-xs text-texto-secundario mt-0.5">
                  Supervisão contínua da rampa de aquecimento, platô de pirólise e resfriamento.
                </p>
              </div>
              <button
                onClick={() => setIsTempModalOpen(true)}
                className="text-xs px-3 py-1.5 rounded-lg bg-superficie-elevada border border-madeira/50 text-texto font-semibold hover:text-brasa transition-colors cursor-pointer"
              >
                Ajustar Setpoint
              </button>
            </div>

            <TemperatureChart
              data={tempHistory}
              targetTemperature={furnace.targetTemperature ?? 450}
            />
          </div>

          {/* Sensores Vinculados */}
          <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
              <h3 className="text-sm font-bold text-texto flex items-center gap-2">
                <Cpu className="w-4 h-4 text-sky-400" />
                Instrumentação IoT & Termopares Vinculados
              </h3>
              <span className="text-xs text-texto-secundario">
                {linkedSensors.length} sensores associados
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {linkedSensors.map((sensor) => (
                <div
                  key={sensor.id}
                  className="p-3.5 rounded-xl bg-superficie-elevada border border-madeira/40 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Cpu className="w-4 h-4 text-texto-secundario" />
                    <div>
                      <strong className="text-texto block">{sensor.name}</strong>
                      <span className="text-texto-secundario text-[11px]">
                        {sensor.code} • {sensor.type}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-texto">
                      {sensor.lastReading !== null ? `${sensor.lastReading}°C` : "—"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUnlinkSensor(sensor.id)}
                      className="p-1 rounded text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Desvincular sensor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {linkedSensors.length === 0 && (
                <p className="text-xs text-texto-secundario col-span-2 py-4 text-center">
                  Nenhum sensor de temperatura vinculado diretamente a este forno.
                </p>
              )}
            </div>

            {/* Vincular novo sensor */}
            {availableSensors.length > 0 && (
              <div className="flex items-center gap-3 pt-3 border-t border-madeira/30">
                <div className="flex-1">
                  <ModernSelect
                    label=""
                    value={selectedSensorId}
                    onChange={(val) => setSelectedSensorId(val)}
                    placeholder="Selecione um sensor disponível para vincular..."
                    options={availableSensors.map((s) => ({
                      value: s.id,
                      label: `${s.name} (${s.code})`,
                      sublabel: `${s.type} • Leitura: ${s.lastReading ?? "—"}°C`,
                    }))}
                  />
                </div>
                <button
                  type="button"
                  disabled={!selectedSensorId}
                  onClick={handleLinkSensor}
                  className="px-4 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 disabled:opacity-40 transition-all cursor-pointer"
                >
                  Vincular
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {activeTab === "maintenance" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Válvulas e Dampers */}
          <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
            <h3 className="text-sm font-bold text-texto flex items-center gap-2 border-b border-madeira/30 pb-3">
              <Sliders className="w-4 h-4 text-amber-400" />
              Controle de Admissão de Ar & Dampers de Exaustão
            </h3>
            <FurnaceValveControls
              furnaceId={furnace.id}
              furnaceName={furnace.name}
              currentTemp={furnace.currentTemperature ?? 150}
              onSmotherTriggered={() =>
                updateFurnace(furnace.id, {
                  status: "cooling",
                  currentStage: "Abafamento de Emergência",
                  targetTemperature: 50,
                })
              }
            />
          </div>

          {/* Checklist NR-12/13 */}
          <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 space-y-4">
            <h3 className="text-sm font-bold text-texto flex items-center gap-2 border-b border-madeira/30 pb-3">
              <ShieldCheck className="w-4 h-4 text-verde-ambiental" />
              Conformidade de Segurança NR-12 e NR-13
            </h3>
            <FurnaceSafetyChecklist
              furnaceId={furnace.id}
              furnaceName={furnace.name}
            />
          </div>

          {/* Ações de Manutenção Preventiva */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsMaintenanceModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-bold text-texto transition-all cursor-pointer"
            >
              <Wrench className="w-4 h-4 text-ambar" />
              Registrar Ordem de Manutenção
            </button>
          </div>
        </motion.div>
      )}

      {/* ── MODAL INICIAR BATELADA ── */}
      <AnimatePresence>
        {isStartModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-superficie rounded-3xl border border-madeira/60 p-6 sm:p-7 shadow-2xl flex flex-col gap-5"
            >
              <div>
                <h3 className="text-lg font-bold text-texto">Iniciar Carbonização</h3>
                <p className="text-xs text-texto-secundario mt-0.5">
                  Abasteça o forno <strong>{furnace.name}</strong>{" "}
                  <span className="text-texto-secundario/80">
                    (Capacidade máx: {(furnace.capacityKg / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}t)
                  </span>{" "}
                  com um lote de madeira disponível.
                </p>
              </div>

              <div>
                <ModernSelect
                  label="Lote de Madeira Disponível"
                  value={selectedLotId}
                  onChange={(val) => setSelectedLotId(val)}
                  placeholder="Selecione um lote no pátio..."
                  options={availableLots.map((l) => {
                    const fits = validateFurnaceLotCapacity(furnace.capacityKg, l.initialWeightKg).valid;
                    return {
                      value: l.id,
                      label: `${l.code} — ${l.woodType}`,
                      sublabel: `${l.volumeM3}m³ • ${(l.initialWeightKg / 1000).toFixed(1)}t • Umidade: ${l.moisture}%`,
                      badge: fits ? undefined : "Excede capacidade",
                    };
                  })}
                  searchable={availableLots.length > 3}
                />
                {!selectedLotCapacityCheck.valid && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-400">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{selectedLotCapacityCheck.message}</span>
                  </div>
                )}
                {availableLots.length === 0 && (
                  <p className="text-xs text-red-400 mt-2">
                    Não há lotes disponíveis no pátio. Cadastre um novo lote primeiro.
                  </p>
                )}
              </div>

              {/* Display Box de Dias de Queima */}
              {(() => {
                const thermal = estimatePeakTemperatureForDays(burnDays, furnace.maxTemperature);
                return (
                  <div className="rounded-2xl bg-superficie-elevada/80 border border-madeira/50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-texto block">Duração da Queima (Dias)</span>
                        <span className="text-[11px] text-texto-secundario">Avanço automático por timer</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-carvao-profundo/70 border border-madeira/60 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => setBurnDays((d) => Math.max(1, d - 1))}
                          className="w-7 h-7 rounded-lg bg-superficie hover:bg-madeira/40 text-texto font-bold text-sm cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={burnDays}
                          onChange={(e) => setBurnDays(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
                          className="w-10 text-center bg-transparent text-sm font-black text-brasa outline-none font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setBurnDays((d) => Math.min(15, d + 1))}
                          className="w-7 h-7 rounded-lg bg-superficie hover:bg-madeira/40 text-texto font-bold text-sm cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-madeira/30">
                      <span className="text-texto-secundario">Pico estimado / Limite do forno:</span>
                      <span className={cn("font-bold font-mono", thermal.isOverheating ? "text-red-400" : "text-emerald-400")}>
                        ~{thermal.peakTemp}°C / {thermal.maxTemp}°C
                      </span>
                    </div>
                    {thermal.isOverheating && (
                      <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-2">
                        Risco de superaquecimento: {burnDays} dias podem ultrapassar o limite de {thermal.maxTemp}°C.
                      </p>
                    )}
                  </div>
                );
              })()}

              <div className="flex gap-3 justify-end pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsStartModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!selectedLotId || !selectedLotCapacityCheck.valid}
                  onClick={handleStartBatch}
                  className="px-5 py-2.5 rounded-xl bg-verde-ambiental text-white text-xs font-bold shadow-md hover:bg-verde-ambiental/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Iniciar Queima
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL AJUSTAR SETPOINT ── */}
      <AnimatePresence>
        {isTempModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-superficie rounded-3xl border border-madeira/60 p-6 shadow-2xl flex flex-col gap-4"
            >
              <h3 className="text-base font-bold text-texto">Ajustar Setpoint de Temperatura</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Temp. Atual (°C)</label>
                  <input
                    type="number"
                    value={tempInput}
                    onChange={(e) => setTempInput(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-texto-secundario">Alvo Desejado (°C)</label>
                  <input
                    type="number"
                    value={targetTempInput}
                    onChange={(e) => setTargetTempInput(e.target.value)}
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto outline-none focus:border-brasa"
                  />
                </div>
              </div>
              <div className="flex gap-3 justify-end pt-2 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsTempModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const c = Number(tempInput);
                    const t = Number(targetTempInput);
                    updateFurnace(furnace.id, {
                      currentTemperature: isNaN(c) ? furnace.currentTemperature : c,
                      targetTemperature: isNaN(t) ? furnace.targetTemperature : t,
                    });
                    showToast("Parâmetros térmicos atualizados!", "success");
                    setIsTempModalOpen(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 transition-all cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Manutenção */}
      <FurnaceMaintenanceModal
        isOpen={isMaintenanceModalOpen}
        onClose={() => setIsMaintenanceModalOpen(false)}
        furnaceId={furnace.id}
        furnaceName={furnace.name}
        onSuccess={() => {
          showToast("Ordem de manutenção registrada com sucesso!", "success");
          setIsMaintenanceModalOpen(false);
        }}
      />
    </div>
  );
}
