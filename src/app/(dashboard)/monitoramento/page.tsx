"use client";

import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressBar } from "@/components/shared/progress-bar";
import { cn } from "@/lib/utils";
import { Flame, Activity, Clock, StopCircle, CheckCircle, Info, FastForward } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import type { Furnace } from "@/types/furnace";
import { showToast } from "@/lib/toast";

function RealtimeTimer({ startedAt }: { startedAt: string | null }) {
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

  return <span className="text-xl font-bold font-mono tracking-tight text-texto">{timeStr}</span>;
}

export default function MonitoramentoPage() {
  const { furnaces, lots, updateFurnace, updateLot, addHistory } = useData();

  const activeStatuses = ["loading", "drying", "carbonization", "producing", "cooling"];
  const producingFurnaces = furnaces.filter((f) => activeStatuses.includes(f.status));
  const availableFurnaces = furnaces.filter((f) => f.status === "available");
  const finishedFurnaces = furnaces.filter((f) => f.status === "finished");
  const maintenanceFurnaces = furnaces.filter((f) => f.status === "maintenance");

  const handleAdvanceStage = useCallback((furnace: Furnace) => {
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
      nextTemp = 465;
    } else if (furnace.progressPercentage < 85) {
      nextStage = "Resfriamento e Vedação";
      nextStatus = "cooling";
      nextPct = 90;
      nextTemp = 140;
    } else {
      nextStage = "Concluído / Pronto para Descarga";
      nextStatus = "finished";
      nextPct = 100;
      nextTemp = 38;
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

    showToast(`Forno ${furnace.name}: avançado para ${nextStage} (${nextPct}%).`, "success");
  }, [lots, updateFurnace, updateLot]);

  const handleStopFurnace = useCallback((furnace: Furnace) => {
    if (!window.confirm(`Deseja realmente pausar o forno ${furnace.name}? Isso mudará o status para 'Manutenção'.`)) return;

    updateFurnace(furnace.id, {
      status: "maintenance",
    });
    showToast(`Forno ${furnace.name} alterado para Manutenção.`, "warning");
  }, [updateFurnace]);

  const handleFinishProcess = useCallback((furnace: Furnace) => {
    if (!window.confirm(`Finalizar a carbonização do forno ${furnace.name}?`)) return;

    const lot = lots.find((l) => l.id === furnace.currentLotId);
    const now = new Date().toISOString();

    // 1. Atualizar Forno
    updateFurnace(furnace.id, {
      status: "finished",
      currentStage: "Concluído / Pronto para Descarga",
      progressPercentage: 100,
    });

    // 2. Atualizar Lote (se existir)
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

      // 3. Gerar Histórico
      const start = furnace.operationStartedAt ? new Date(furnace.operationStartedAt).getTime() : Date.now();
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
  }, [lots, updateFurnace, updateLot, addHistory]);

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Monitoramento em Tempo Real"
        description="Acompanhamento dinâmico dos processos ativos de carbonização"
      />

      {/* Dashboard KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Produzindo", value: producingFurnaces.length, color: "text-brasa", bg: "bg-brasa/10", border: "border-brasa/30" },
          { label: "Livres", value: availableFurnaces.length, color: "text-verde-ambiental", bg: "bg-verde-ambiental/10", border: "border-verde-ambiental/30" },
          { label: "Finalizados", value: finishedFurnaces.length, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
          { label: "Manutenção", value: maintenanceFurnaces.length, color: "text-ambar", bg: "bg-ambar/10", border: "border-ambar/30" },
          { label: "Prod. Média/Ciclo", value: "~15.2t", color: "text-texto", bg: "bg-superficie-elevada", border: "border-madeira/50" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className={cn("flex flex-col gap-1 rounded-2xl border p-4 shadow-sm", stat.bg, stat.border)}
          >
            <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold">{stat.label}</span>
            <span className={cn("text-2xl font-black", stat.color)}>{stat.value}</span>
          </motion.div>
        ))}
      </div>

      {/* Active processes */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Activity className="w-5 h-5 text-brasa animate-pulse" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-texto">
            Processos em Andamento
          </h2>
        </div>

        {producingFurnaces.length === 0 ? (
          <div className="bg-superficie rounded-3xl border border-madeira/50 p-12 text-center shadow-lg">
            <Flame className="w-12 h-12 text-texto-secundario/20 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-texto mb-1">Nenhum forno produzindo</h3>
            <p className="text-sm text-texto-secundario mb-4">Inicie a carbonização em um forno livre para monitorá-lo aqui.</p>
            <Link href="/fornos" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brasa text-white text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all">
              Ver Fornos Livres
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {producingFurnaces.map((furnace, i) => {
              const lot = lots.find((l) => l.id === furnace.currentLotId);

              return (
                <motion.div
                  key={furnace.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className="bg-superficie/90 backdrop-blur-xl rounded-3xl border border-brasa/30 p-6 shadow-2xl shadow-brasa/5 flex flex-col gap-6 relative overflow-hidden"
                >
                  {/* Visual Indicator of Activity */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brasa/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />

                  {/* Header */}
                  <div className="flex items-start justify-between relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brasa/15 border border-brasa/30 shadow-inner">
                        <Flame className="w-7 h-7 text-brasa animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-texto mb-0.5">{furnace.name}</h3>
                        <p className="text-xs font-semibold text-brasa bg-brasa/10 px-2.5 py-0.5 rounded-full inline-block">
                          {furnace.code} • Produzindo
                        </p>
                      </div>
                    </div>
                    {lot && (
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold mb-0.5">Lote Utilizado</p>
                        <p className="text-sm font-bold text-texto">{lot.code}</p>
                        <p className="text-xs text-texto-secundario">{lot.woodType}</p>
                      </div>
                    )}
                  </div>

                  {/* Time & Progress */}
                  <div className="bg-superficie-elevada rounded-2xl p-5 border border-madeira/50 flex flex-col gap-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold flex items-center gap-1.5 mb-1">
                          <Clock className="w-3.5 h-3.5 text-ambar" />
                          Tempo Ativo
                        </span>
                        <RealtimeTimer startedAt={furnace.operationStartedAt} />
                      </div>

                      <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-bold mb-1">
                          Início
                        </span>
                        <span className="text-sm font-semibold text-texto">
                          {furnace.operationStartedAt ? new Date(furnace.operationStartedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-texto">Progresso Estimado</span>
                        <span className="text-xs font-black text-brasa">{furnace.progressPercentage}%</span>
                      </div>
                      <ProgressBar value={furnace.progressPercentage} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 relative z-10 pt-2 border-t border-madeira/30">
                    <button
                      onClick={() => handleAdvanceStage(furnace)}
                      className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold shadow-lg shadow-brasa/20 hover:bg-brasa/90 transition-all cursor-pointer"
                    >
                      <FastForward className="w-4 h-4" />
                      Avançar ({furnace.progressPercentage}%)
                    </button>

                    <button
                      onClick={() => handleFinishProcess(furnace)}
                      className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-verde-ambiental text-white text-sm font-bold shadow-lg shadow-verde-ambiental/20 hover:bg-verde-ambiental/90 transition-all cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Finalizar
                    </button>

                    <button
                      onClick={() => handleStopFurnace(furnace)}
                      className="flex items-center justify-center gap-2 px-3 py-3.5 rounded-xl bg-superficie-elevada border border-madeira/80 text-texto-secundario text-sm font-bold hover:text-ambar hover:border-ambar/50 transition-all cursor-pointer"
                      title="Pausar forno"
                    >
                      <StopCircle className="w-4 h-4" />
                    </button>

                    <Link
                      href={`/fornos/${furnace.id}`}
                      className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-superficie-elevada border border-madeira/80 text-texto-secundario text-sm font-bold hover:text-texto hover:bg-madeira/20 transition-all"
                    >
                      <Info className="w-4 h-4" />
                      Detalhes
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
