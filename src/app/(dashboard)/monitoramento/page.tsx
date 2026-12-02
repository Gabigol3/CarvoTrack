"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressBar } from "@/components/shared/progress-bar";
import { cn } from "@/lib/utils";
import {
  Flame,
  Activity,
  Clock,
  StopCircle,
  CheckCircle,
  Info,
  FastForward,
  LayoutGrid,
  List,
  Map as MapIcon,
  Volume2,
  VolumeX,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  X,
  RefreshCw,
  Edit2,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useCallback, useMemo } from "react";
import type { Furnace } from "@/types/furnace";
import { showToast } from "@/lib/toast";
import { SynopticMap } from "@/components/monitoring/synoptic-map";
import { acknowledgeAlarmAction } from "@/actions/furnaces";
import { calculateNextPyrolysisStage } from "@/domain/pyrolysis";
import {
  computeTimedCarbonizationState,
  getPlannedBurnDays,
  estimatePeakTemperatureForDays,
} from "@/lib/furnace-validation";

function RealtimeTimer({ startedAt, className }: { startedAt: string | null; className?: string }) {
  const [timeStr, setTimeStr] = useState(() => {
    if (!startedAt) return "—";
    const start = new Date(startedAt).getTime();
    const now = Date.now();
    const diff = Math.max(0, now - start);
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return `${d.toString().padStart(2, "0")}d ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  });

  useEffect(() => {
    if (!startedAt) return;

    const start = new Date(startedAt).getTime();

    const updateTime = () => {
      const now = Date.now();
      const diff = now - start;
      if (diff < 0) return;

      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setTimeStr(
        `${d.toString().padStart(2, "0")}d ${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`
      );
    };

    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return <span className={cn("text-sm font-bold font-mono tracking-tight text-texto", className)}>{timeStr}</span>;
}

export default function MonitoramentoPage() {
  const { furnaces, lots, updateFurnace, updateLot, addHistory } = useData();

  // Modo de visualização: Cartões vs Lista vs Mapa Sinóptico
  const [viewMode, setViewMode] = useState<"cards" | "list" | "synoptic">("cards");
  const [selectedFurnace, setSelectedFurnace] = useState<Furnace | null>(null);

  // Alarme Sonoro via Web Audio API
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Gestão de Alarmes ISA-18.2 (ACK)
  const [acknowledgedAlarms, setAcknowledgedAlarms] = useState<Record<string, boolean>>({});
  const [ackModalOpen, setAckModalOpen] = useState(false);
  const [alarmFurnaceToAck, setAlarmFurnaceToAck] = useState<Furnace | null>(null);
  const [ackJustification, setAckJustification] = useState("");
  const [isSubmittingAck, setIsSubmittingAck] = useState(false);

  // Modal Editar Dias de Queima
  const [editingDaysFurnace, setEditingDaysFurnace] = useState<Furnace | null>(null);
  const [editDaysValue, setEditDaysValue] = useState<number>(3);

  // Fornos em condição de alarme (> 520°C ou status ALERTA)
  const alarmFurnaces = useMemo(() => {
    return furnaces.filter(
      (f) =>
        ((f.currentTemperature ?? 0) >= 520 || f.status === "alert") &&
        !acknowledgedAlarms[f.id]
    );
  }, [furnaces, acknowledgedAlarms]);

  // Disparo de Bip Sonoro quando houver alarme ativo
  const playAlertBuzzer = useCallback(() => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch { }
  }, [soundEnabled]);

  useEffect(() => {
    if (alarmFurnaces.length > 0 && soundEnabled) {
      const buzzerInterval = setInterval(playAlertBuzzer, 2500);
      return () => clearInterval(buzzerInterval);
    }
  }, [alarmFurnaces.length, soundEnabled, playAlertBuzzer]);

  // Conexão com SSE Stream em Tempo Real
  useEffect(() => {
    if (typeof window === "undefined") return;
    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/v1/monitoramento/stream");
      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          // Telemetria sincronizada com o backend
          if (Array.isArray(data.furnaces)) {
            data.furnaces.forEach((liveF: any) => {
              const local = furnaces.find((f) => f.id === liveF.id);
              if (
                local &&
                liveF.currentTemperature !== null &&
                local.currentTemperature !== liveF.currentTemperature
              ) {
                updateFurnace(liveF.id, {
                  currentTemperature: liveF.currentTemperature,
                  sensorOnline: liveF.sensorOnline,
                });
              }
            });
          }
        } catch { }
      };
    } catch { }

    return () => {
      if (es) es.close();
    };
  }, [furnaces, updateFurnace]);

  const activeStatuses = ["loading", "drying", "carbonization", "producing", "cooling"];
  const producingFurnaces = furnaces.filter((f) => activeStatuses.includes(f.status));
  const availableFurnaces = furnaces.filter((f) => f.status === "available");
  const finishedFurnaces = furnaces.filter((f) => f.status === "finished");
  const maintenanceFurnaces = furnaces.filter((f) => f.status === "maintenance");

  // Avanço automático de etapa & simulação relativa de temperatura com base no timer
  useEffect(() => {
    const syncTimedStages = () => {
      const nowMs = Date.now();
      furnaces.forEach((f) => {
        if (!activeStatuses.includes(f.status) || !f.operationStartedAt) return;
        const nextState = computeTimedCarbonizationState({
          operationStartedAt: f.operationStartedAt,
          estimatedCompletionAt: f.estimatedCompletionAt,
          maxTemperature: f.maxTemperature,
          nowMs,
        });

        const hasChanges =
          nextState.progressPercentage !== f.progressPercentage ||
          nextState.status !== f.status ||
          nextState.stage !== f.currentStage ||
          nextState.simulatedTemperature !== f.currentTemperature;

        if (hasChanges) {
          updateFurnace(f.id, {
            progressPercentage: nextState.progressPercentage,
            status: nextState.status,
            currentStage: nextState.stage,
            currentTemperature: nextState.simulatedTemperature,
          });
        }
      });
    };

    syncTimedStages();
    const timer = setInterval(syncTimedStages, 15000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [furnaces, updateFurnace]);

  const openEditDaysModal = (furnace: Furnace) => {
    setEditingDaysFurnace(furnace);
    setEditDaysValue(getPlannedBurnDays(furnace.operationStartedAt, furnace.estimatedCompletionAt));
  };

  const handleSaveBurnDays = () => {
    if (!editingDaysFurnace) return;
    const safeDays = Math.max(1, Math.min(15, Number(editDaysValue) || 3));
    const startMs = editingDaysFurnace.operationStartedAt
      ? new Date(editingDaysFurnace.operationStartedAt).getTime()
      : Date.now();
    const newEndIso = new Date(startMs + safeDays * 24 * 3600 * 1000).toISOString();

    const nextState = computeTimedCarbonizationState({
      operationStartedAt: editingDaysFurnace.operationStartedAt || new Date(startMs).toISOString(),
      estimatedCompletionAt: newEndIso,
      maxTemperature: editingDaysFurnace.maxTemperature,
    });

    updateFurnace(editingDaysFurnace.id, {
      estimatedCompletionAt: newEndIso,
      progressPercentage: nextState.progressPercentage,
      status: nextState.status,
      currentStage: nextState.stage,
      currentTemperature: nextState.simulatedTemperature,
    });

    const thermal = estimatePeakTemperatureForDays(safeDays, editingDaysFurnace.maxTemperature);
    showToast(
      thermal.isOverheating
        ? `Duração ajustada para ${safeDays} dias — Atenção: risco de superaquecimento (~${thermal.peakTemp}°C > ${thermal.maxTemp}°C)!`
        : `Duração da queima atualizada para ${safeDays} dias (${editingDaysFurnace.name}).`,
      thermal.isOverheating ? "warning" : "success",
      {
        title: thermal.isOverheating ? "Alerta Térmico de Duração" : "Duração Atualizada",
        notifyCenter: thermal.isOverheating,
        category: thermal.isOverheating ? "alerta" : "forno",
        href: `/fornos/${editingDaysFurnace.id}`,
      }
    );
    setEditingDaysFurnace(null);
  };

  const handleAdvanceStage = useCallback(
    (furnace: Furnace) => {
      const lot = lots.find((l) => l.id === furnace.currentLotId);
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

      showToast(`Forno ${furnace.name}: avançado para ${nextStage} (${nextPct}%).`, "success");
    },
    [lots, updateFurnace, updateLot]
  );

  const handleStopFurnace = useCallback(
    (furnace: Furnace) => {
      if (
        !window.confirm(
          `Deseja realmente pausar o forno ${furnace.name}? Isso mudará o status para 'Manutenção'.`
        )
      )
        return;

      updateFurnace(furnace.id, {
        status: "maintenance",
      });
      showToast(`Forno ${furnace.name} alterado para Manutenção.`, "warning", {
        title: "Forno em Manutenção",
        notifyCenter: true,
        category: "manutencao",
        href: `/fornos/${furnace.id}`,
      });
    },
    [updateFurnace]
  );

  const handleFinishProcess = useCallback(
    (furnace: Furnace) => {
      if (!window.confirm(`Finalizar a carbonização do forno ${furnace.name}?`)) return;

      const lot = lots.find((l) => l.id === furnace.currentLotId);
      const now = new Date().toISOString();

      updateFurnace(furnace.id, {
        status: "finished",
        currentStage: "Concluído / Pronto para Descarga",
        progressPercentage: 100,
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

        const start = furnace.operationStartedAt
          ? new Date(furnace.operationStartedAt).getTime()
          : Date.now();
        const end = Date.now();
        const diffHours = (end - start) / (1000 * 60 * 60);

        addHistory({
          id: `hist_${Date.now()}`,
          furnaceId: furnace.id,
          furnaceName: furnace.name,
          lotId: lot.id,
          lotCode: lot.code,
          startedAt: furnace.operationStartedAt || now,
          completedAt: now,
          totalTimeHours: Number(diffHours.toFixed(1)) || 72,
          operatorName: furnace.operatorName || "Operador",
          notes: "Processo finalizado pelo monitoramento.",
          result: "success",
          createdAt: now,
        });
      }

      showToast(`Processo do forno ${furnace.name} finalizado com sucesso!`, "success");
    },
    [lots, updateFurnace, updateLot, addHistory]
  );

  const openAckModal = (furnace: Furnace) => {
    setAlarmFurnaceToAck(furnace);
    setAckJustification(
      `Ajustada vazão de damper para conter temperatura de ${furnace.currentTemperature}°C`
    );
    setAckModalOpen(true);
  };

  const handleConfirmAck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alarmFurnaceToAck) return;

    try {
      setIsSubmittingAck(true);
      const res = await acknowledgeAlarmAction(
        alarmFurnaceToAck.id,
        `Temperatura Crítica: ${alarmFurnaceToAck.currentTemperature}°C`,
        ackJustification
      );

      if (res.success) {
        setAcknowledgedAlarms((prev) => ({ ...prev, [alarmFurnaceToAck.id]: true }));
        showToast(
          `Alarme do forno ${alarmFurnaceToAck.name} reconhecido com sucesso (ISA-18.2).`,
          "success"
        );
        setAckModalOpen(false);
      } else {
        showToast(res.error || "Erro ao reconhecer alarme.", "error");
      }
    } catch {
      showToast("Falha ao registrar ACK no servidor.", "error");
    } finally {
      setIsSubmittingAck(false);
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Monitoramento SCADA em Tempo Real"
          description="Telemetria contínua, mapa sinóptico de pátio e gestão de alarmes industriais (ISA-18.2)."
        />

        {/* View Switcher & Audio Beeper Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              showToast(next ? "Alarme sonoro ativado." : "Alarme sonoro silenciado.", "info");
            }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer",
              soundEnabled
                ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
                : "bg-superficie border-madeira/50 text-texto-secundario hover:text-texto"
            )}
            title="Alternar bip sonoro de alarmes"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {soundEnabled ? "Bip Ativo" : "Bip Mudo"}
          </button>

          <div className="flex items-center gap-1 bg-superficie-elevada p-1 rounded-xl border border-madeira/50">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                viewMode === "cards"
                  ? "bg-brasa text-carvao-profundo shadow-xs font-bold"
                  : "text-texto-secundario hover:text-texto"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cartões
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                viewMode === "list"
                  ? "bg-brasa text-carvao-profundo shadow-xs font-bold"
                  : "text-texto-secundario hover:text-texto"
              )}
            >
              <List className="w-3.5 h-3.5" />
              Lista
            </button>
            <button
              type="button"
              onClick={() => setViewMode("synoptic")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                viewMode === "synoptic"
                  ? "bg-brasa text-carvao-profundo shadow-xs font-bold"
                  : "text-texto-secundario hover:text-texto"
              )}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Mapa Sinóptico
            </button>
          </div>
        </div>
      </div>

      {/* ── BARRA DE ALARMES ATIVOS NÃO RECONHECIDOS (ISA-18.2) ── */}
      {alarmFurnaces.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {alarmFurnaces.map((af) => (
            <div
              key={af.id}
              className="p-4 rounded-2xl bg-red-600/15 border-2 border-red-500 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-red-400">
                    ALARME DE SOBREAQUECIMENTO: {af.name} ({af.code}) a {af.currentTemperature}°C
                  </h3>
                  <p className="text-[11px] text-texto-secundario">
                    A temperatura ultrapassou o limiar de segurança. Ação e reconhecimento obrigatórios.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAckModal(af)}
                  className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Reconhecer Alarme (ACK)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dashboard KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          {
            label: "Produzindo",
            value: producingFurnaces.length,
            color: "text-brasa",
            bg: "bg-brasa/10",
            border: "border-brasa/30",
          },
          {
            label: "Livres",
            value: availableFurnaces.length,
            color: "text-verde-ambiental",
            bg: "bg-verde-ambiental/10",
            border: "border-verde-ambiental/30",
          },
          {
            label: "Finalizados",
            value: finishedFurnaces.length,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
            border: "border-blue-500/30",
          },
          {
            label: "Manutenção",
            value: maintenanceFurnaces.length,
            color: "text-ambar",
            bg: "bg-ambar/10",
            border: "border-ambar/30",
          },
          {
            label: "Prod. Média/Ciclo",
            value: "~15.2t",
            color: "text-texto",
            bg: "bg-superficie-elevada",
            border: "border-madeira/50",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className={cn("flex flex-col gap-1 rounded-2xl border p-4 shadow-sm", stat.bg, stat.border)}
          >
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold">
              {stat.label}
            </span>
            <span className={cn("text-2xl font-black", stat.color)}>{stat.value}</span>
          </motion.div>
        ))}
      </div>

      {/* ── RENDERIZAÇÃO: MAPA SINÓPTICO VS CARTÕES ── */}
      {viewMode === "synoptic" ? (
        <SynopticMap
          furnaces={furnaces}
          selectedFurnaceId={selectedFurnace?.id ?? null}
          onSelectFurnace={(f) => setSelectedFurnace(f)}
        />
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-brasa animate-pulse" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-texto">
              Processos em Andamento ({producingFurnaces.length})
            </h2>
          </div>

          {producingFurnaces.length === 0 ? (
            <div className="bg-superficie rounded-3xl border border-madeira/50 p-12 text-center shadow-lg">
              <Flame className="w-12 h-12 text-texto-secundario/20 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-texto mb-1">Nenhum forno produzindo</h3>
              <p className="text-sm text-texto-secundario mb-4">
                Inicie a carbonização em um forno livre para monitorá-lo aqui.
              </p>
              <Link
                href="/fornos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
              >
                Ver Fornos Livres
              </Link>
            </div>
          ) : viewMode === "list" ? (
            <div className="bg-superficie rounded-2xl border border-madeira/50 overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-madeira/50 bg-superficie-elevada/50 text-[10px] uppercase tracking-wider text-texto-secundario font-bold">
                      <th className="px-4 py-3">Forno / Etapa</th>
                      <th className="px-4 py-3">Lote</th>
                      <th className="px-4 py-3">Tempo Ativo</th>
                      <th className="px-4 py-3">Temp. Interna</th>
                      <th className="px-4 py-3 min-w-[160px]">Progresso</th>
                      <th className="px-4 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-madeira/30">
                    {producingFurnaces.map((furnace) => {
                      const lot = lots.find((l) => l.id === furnace.currentLotId);
                      return (
                        <tr key={furnace.id} className="hover:bg-madeira/10 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brasa/15 border border-brasa/30">
                                <Flame className="w-4 h-4 text-brasa animate-pulse" />
                              </div>
                              <div>
                                <p className="font-bold text-texto text-sm leading-tight">{furnace.name}</p>
                                <p className="text-[11px] text-brasa font-semibold">
                                  {furnace.code} • {furnace.currentStage || "Produzindo"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {lot ? (
                              <div>
                                <p className="font-bold text-texto">{lot.code}</p>
                                <p className="text-[11px] text-texto-secundario">{lot.woodType}</p>
                              </div>
                            ) : (
                              <span className="text-texto-secundario">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <RealtimeTimer startedAt={furnace.operationStartedAt} className="text-xs" />
                              <button
                                type="button"
                                onClick={() => openEditDaysModal(furnace)}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-superficie-elevada border border-madeira/50 text-[10px] font-bold text-brasa hover:bg-brasa/10 cursor-pointer"
                                title="Editar dias programados"
                              >
                                {getPlannedBurnDays(furnace.operationStartedAt, furnace.estimatedCompletionAt)}d
                                <Edit2 className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-mono font-bold text-sm text-brasa">
                              {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1">
                                <ProgressBar value={furnace.progressPercentage} />
                              </div>
                              <span className="font-bold text-brasa w-9 text-right">
                                {furnace.progressPercentage}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAdvanceStage(furnace)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brasa text-carvao-profundo font-bold hover:bg-brasa/90 transition-colors cursor-pointer"
                                title="Avançar etapa"
                              >
                                <FastForward className="w-3.5 h-3.5" />
                                Avançar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFinishProcess(furnace)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-verde-ambiental text-white font-bold hover:bg-verde-ambiental/90 transition-colors cursor-pointer"
                                title="Finalizar carbonização"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                Finalizar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStopFurnace(furnace)}
                                className="p-1.5 rounded-lg bg-superficie-elevada border border-madeira/60 text-texto-secundario hover:text-ambar hover:border-ambar/50 transition-colors cursor-pointer"
                                title="Pausar forno"
                              >
                                <StopCircle className="w-3.5 h-3.5" />
                              </button>
                              <Link
                                href={`/fornos/${furnace.id}`}
                                className="p-1.5 rounded-lg bg-superficie-elevada border border-madeira/60 text-texto-secundario hover:text-texto hover:bg-madeira/20 transition-colors cursor-pointer"
                                title="Ver detalhes"
                              >
                                <Info className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {producingFurnaces.map((furnace, i) => {
                const lot = lots.find((l) => l.id === furnace.currentLotId);

                return (
                  <motion.div
                    key={furnace.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, delay: i * 0.05 }}
                    className="bg-superficie/90 backdrop-blur-xl rounded-2xl border border-brasa/30 p-4 shadow-lg shadow-brasa/5 flex flex-col gap-3.5 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brasa/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />

                    <div className="flex items-start justify-between gap-2 relative z-10">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brasa/15 border border-brasa/30 shadow-inner">
                          <Flame className="w-5 h-5 text-brasa animate-pulse" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-black text-texto truncate">{furnace.name}</h3>
                          <p className="text-[11px] font-semibold text-brasa bg-brasa/10 px-2 py-0.5 rounded-full inline-block truncate max-w-full">
                            {furnace.code} • {furnace.currentStage || "Produzindo"}
                          </p>
                        </div>
                      </div>
                      {lot && (
                        <div className="text-right shrink-0">
                          <p className="text-[9px] uppercase tracking-wider text-texto-secundario font-bold">
                            Lote
                          </p>
                          <p className="text-xs font-bold text-texto">{lot.code}</p>
                          <p className="text-[10px] text-texto-secundario truncate max-w-[90px]">{lot.woodType}</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-superficie-elevada rounded-xl p-3.5 border border-madeira/50 flex flex-col gap-2.5 relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-texto-secundario font-bold flex items-center gap-1 mb-0.5">
                            <Clock className="w-3 h-3 text-ambar" />
                            Tempo Ativo
                            <button
                              type="button"
                              onClick={() => openEditDaysModal(furnace)}
                              className="ml-1 inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-superficie border border-madeira/60 text-[9px] font-bold text-brasa hover:border-brasa cursor-pointer"
                              title="Editar dias de queima"
                            >
                              {getPlannedBurnDays(furnace.operationStartedAt, furnace.estimatedCompletionAt)}d
                              <Edit2 className="w-2.5 h-2.5" />
                            </button>
                          </span>
                          <RealtimeTimer startedAt={furnace.operationStartedAt} className="text-sm" />
                        </div>

                        <div className="flex flex-col items-end">
                          <span className="text-[9px] uppercase tracking-wider text-texto-secundario font-bold mb-0.5">
                            Temp. / Limite
                          </span>
                          <span
                            className={cn(
                              "text-base font-bold font-mono",
                              (furnace.currentTemperature ?? 0) > (furnace.maxTemperature ?? 500)
                                ? "text-red-400"
                                : "text-brasa"
                            )}
                          >
                            {furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—"}
                            <span className="text-[10px] text-texto-secundario font-normal ml-1">
                              / {furnace.maxTemperature ?? 500}°C
                            </span>
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-texto">Progresso do Ciclo</span>
                          <span className="text-[11px] font-black text-brasa">
                            {furnace.progressPercentage}%
                          </span>
                        </div>
                        <ProgressBar value={furnace.progressPercentage} />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 relative z-10 pt-2 border-t border-madeira/30">
                      <button
                        type="button"
                        onClick={() => handleAdvanceStage(furnace)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brasa text-carvao-profundo text-xs font-bold shadow-sm hover:bg-brasa/90 transition-all cursor-pointer"
                      >
                        <FastForward className="w-3.5 h-3.5" />
                        Avançar ({furnace.progressPercentage}%)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFinishProcess(furnace)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-verde-ambiental text-white text-xs font-bold shadow-sm hover:bg-verde-ambiental/90 transition-all cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Finalizar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStopFurnace(furnace)}
                        className="flex items-center justify-center p-2 rounded-lg bg-superficie-elevada border border-madeira/80 text-texto-secundario hover:text-ambar hover:border-ambar/50 transition-all cursor-pointer"
                        title="Pausar forno"
                      >
                        <StopCircle className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        href={`/fornos/${furnace.id}`}
                        className="flex items-center justify-center p-2 rounded-lg bg-superficie-elevada border border-madeira/80 text-texto-secundario hover:text-texto hover:bg-madeira/20 transition-all cursor-pointer"
                        title="Detalhes do forno"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Editar Dias de Queima do Forno em Carbonização */}
      <AnimatePresence>
        {editingDaysFurnace && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-superficie rounded-3xl border border-madeira/60 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
                <div>
                  <h3 className="text-base font-bold text-texto">
                    Ajustar Dias de Queima — {editingDaysFurnace.name}
                  </h3>
                  <p className="text-xs text-texto-secundario mt-0.5">
                    O timer e a temperatura simulada serão recalculados automaticamente.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingDaysFurnace(null)}
                  className="p-1 rounded-lg text-texto-secundario hover:text-texto cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(() => {
                const thermal = estimatePeakTemperatureForDays(editDaysValue, editingDaysFurnace.maxTemperature);
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-superficie-elevada rounded-2xl p-4 border border-madeira/50">
                      <span className="text-xs font-bold text-texto">Duração Total (Dias)</span>
                      <div className="flex items-center gap-2 bg-carvao-profundo/70 border border-madeira/60 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => setEditDaysValue((d) => Math.max(1, d - 1))}
                          className="w-8 h-8 rounded-lg bg-superficie hover:bg-madeira/40 text-texto font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={editDaysValue}
                          onChange={(e) => setEditDaysValue(Math.max(1, Math.min(15, Number(e.target.value) || 1)))}
                          className="w-12 text-center bg-transparent text-base font-black text-brasa outline-none font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setEditDaysValue((d) => Math.min(15, d + 1))}
                          className="w-8 h-8 rounded-lg bg-superficie hover:bg-madeira/40 text-texto font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs px-1">
                      <span className="text-texto-secundario">Pico estimado / Limite do forno:</span>
                      <span className={cn("font-bold font-mono", thermal.isOverheating ? "text-red-400" : "text-emerald-400")}>
                        ~{thermal.peakTemp}°C / {thermal.maxTemp}°C
                      </span>
                    </div>

                    {thermal.isOverheating && (
                      <div className="flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-400">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          Atenção: {editDaysValue} dias podem gerar superaquecimento acima do limite de {thermal.maxTemp}°C!
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex gap-3 justify-end pt-2 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setEditingDaysFurnace(null)}
                  className="px-4 py-2 rounded-xl bg-superficie-elevada border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveBurnDays}
                  className="px-5 py-2 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 cursor-pointer"
                >
                  Salvar Dias
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Drawer / Painel Lateral de Forno Selecionado no Mapa Sinóptico */}
      <AnimatePresence>
        {selectedFurnace && (
          <div className="fixed inset-0 z-50 flex items-center justify-end p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="w-full max-w-md bg-superficie rounded-3xl border border-madeira/80 p-6 shadow-2xl flex flex-col justify-between max-h-[90vh] overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between border-b border-madeira/30 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-brasa" />
                    <h3 className="text-base font-bold text-texto">{selectedFurnace.name}</h3>
                  </div>
                  <button
                    onClick={() => setSelectedFurnace(null)}
                    className="p-1 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-superficie-elevada border border-madeira/40">
                      <span className="text-[10px] uppercase font-bold text-texto-secundario">Código</span>
                      <p className="text-sm font-bold text-texto">{selectedFurnace.code}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-superficie-elevada border border-madeira/40">
                      <span className="text-[10px] uppercase font-bold text-texto-secundario">Status</span>
                      <p className="text-sm font-bold text-brasa">{selectedFurnace.status}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-superficie-elevada border border-madeira/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-texto-secundario">
                        Temperatura Atual
                      </span>
                      <p className="text-2xl font-black text-brasa">
                        {selectedFurnace.currentTemperature !== null
                          ? `${selectedFurnace.currentTemperature}°C`
                          : "28°C"}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-texto-secundario">Progresso</span>
                      <p className="text-xl font-bold text-texto">{selectedFurnace.progressPercentage}%</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-texto-secundario mb-1 block">
                      Etapa Operacional
                    </span>
                    <p className="text-sm font-medium text-texto">
                      {selectedFurnace.currentStage || "Livre / Aguardando Abastecimento"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-madeira/30 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFurnace(null)}
                  className="flex-1 py-2.5 rounded-xl bg-superficie-elevada text-xs font-semibold text-texto-secundario hover:text-texto cursor-pointer"
                >
                  Fechar
                </button>
                <Link
                  href={`/fornos/${selectedFurnace.id}`}
                  className="flex-1 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold text-center hover:bg-brasa/90 shadow-md cursor-pointer"
                >
                  Abrir Forno Completo
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal ACK de Alarme ISA-18.2 */}
      <AnimatePresence>
        {ackModalOpen && alarmFurnaceToAck && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-superficie rounded-3xl border border-red-500/80 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2 border-b border-madeira/30 pb-3">
                <ShieldAlert className="w-5 h-5 text-red-500" />
                <h3 className="text-base font-bold text-texto">
                  Reconhecimento de Alarme (ISA-18.2 ACK)
                </h3>
              </div>

              <p className="text-xs text-texto-secundario">
                Forno: <strong className="text-texto">{alarmFurnaceToAck.name}</strong> ({alarmFurnaceToAck.code}).
                Temperatura registrada: <strong className="text-red-400">{alarmFurnaceToAck.currentTemperature}°C</strong>.
              </p>

              <form onSubmit={handleConfirmAck} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-texto-secundario mb-1">
                    Tratativa Técnica Operacional *
                  </label>
                  <textarea
                    rows={3}
                    value={ackJustification}
                    onChange={(e) => setAckJustification(e.target.value)}
                    placeholder="Ex: Regulagem de dampers para abafamento parcial da tiragem e medição com pirômetro óptico manual."
                    className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none resize-none"
                    required
                  />
                  <span className="text-[10px] text-texto-secundario mt-1 block">
                    Garante rastreabilidade da tratativa de contenção térmica no banco de dados.
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-madeira/30">
                  <button
                    type="button"
                    onClick={() => setAckModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingAck}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingAck ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Confirmar Ciência (ACK)
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
