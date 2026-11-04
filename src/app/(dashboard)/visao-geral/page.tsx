"use client";

import { memo, useCallback, useEffect, useState } from "react";
import { ProductionNucleus } from "@/components/dashboard/production-nucleus";
import { FurnaceStatus } from "@/components/dashboard/furnace-status";
import { EnvironmentalImpact } from "@/components/dashboard/environmental-impact";
import { ProductionChart } from "@/components/dashboard/production-chart";
import { RealtimeActivity } from "@/components/dashboard/realtime-activity";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { OperationalRibbon } from "@/components/dashboard/operational-ribbon";
import { OperationalAlerts } from "@/components/dashboard/operational-alerts";
import { QuickActionsBar } from "@/components/dashboard/quick-actions-bar";
import { useSidebar } from "@/contexts/sidebar-context";
import type { DashboardPeriod } from "@/lib/dashboard-period";
import { cn } from "@/lib/utils";

// Widgets sem props próprias: memoizados para não re-renderizar a cada mudança de
// período, slide do Kiosk ou outro estado local da página.
const MemoProductionNucleus = memo(ProductionNucleus);
const MemoFurnaceStatus = memo(FurnaceStatus);
const MemoRealtimeActivity = memo(RealtimeActivity);
const MemoQuickActionsBar = memo(QuickActionsBar);

/** Intervalo de rotação das telas no Modo Sala de Controle. */
const KIOSK_ROTATION_MS = 30_000;

const KIOSK_SLIDES = [
  { id: 0, label: "Visão Geral" },
  { id: 1, label: "Operação & Produção" },
] as const;

type KioskSlideId = (typeof KIOSK_SLIDES)[number]["id"];

export default function VisaoGeralPage() {
  const { isKioskMode, setKioskMode } = useSidebar();
  const [period, setPeriod] = useState<DashboardPeriod>("mes");
  const [kioskSlide, setKioskSlide] = useState<KioskSlideId>(0);
  // Incrementado a cada seleção manual de slide para reiniciar a contagem dos 30 s.
  const [rotationNonce, setRotationNonce] = useState(0);

  const exitKiosk = useCallback(() => {
    setKioskMode(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [setKioskMode]);

  const enterKiosk = useCallback(async () => {
    setKioskSlide(0);
    setKioskMode(true);
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {
      // O navegador pode negar tela cheia nativa; o Modo TV segue ativo sem ela.
    }
  }, [setKioskMode]);

  const toggleKiosk = useCallback(() => {
    if (isKioskMode) {
      exitKiosk();
    } else {
      void enterKiosk();
    }
  }, [isKioskMode, enterKiosk, exitKiosk]);

  const selectKioskSlide = useCallback((id: KioskSlideId) => {
    setKioskSlide(id);
    setRotationNonce((n) => n + 1);
  }, []);

  // Sai do Modo TV quando o usuário encerra a tela cheia pelo navegador (ESC/F11)
  // e também com ESC caso a tela cheia nativa tenha sido negada.
  useEffect(() => {
    if (!isKioskMode) return;

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) setKioskMode(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") exitKiosk();
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isKioskMode, setKioskMode, exitKiosk]);

  // Carrossel automático entre as telas do Modo TV.
  useEffect(() => {
    if (!isKioskMode) return;
    const timer = setInterval(() => {
      setKioskSlide((current) => (current === 0 ? 1 : 0));
    }, KIOSK_ROTATION_MS);
    return () => clearInterval(timer);
  }, [isKioskMode, rotationNonce]);

  // O estado do Kiosk vive no layout (persiste entre rotas): garante que sair desta
  // página nunca deixe a sidebar escondida ou a tela cheia ativa.
  useEffect(() => {
    return () => {
      setKioskMode(false);
      if (typeof document !== "undefined" && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [setKioskMode]);

  return (
    <div className="flex flex-col gap-8 lg:gap-10 pb-12">
      {/* 1. Header Operacional da Planta */}
      <DashboardHeader
        period={period}
        onPeriodChange={setPeriod}
        isKioskMode={isKioskMode}
        onToggleKiosk={toggleKiosk}
      />

      {isKioskMode && kioskSlide === 1 ? (
        <>
          {/* Modo TV • Tela 2: operação em tempo real e produção */}
          <section>
            <OperationalAlerts />
          </section>

          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
            <MemoRealtimeActivity />
            <ProductionChart />
          </section>
        </>
      ) : (
        <>
          {/* 2. Ribbon de Indicadores Operacionais */}
          <OperationalRibbon period={period} />

          {/* 
            3. Elemento Central Orbital
            Mantendo a estética única e impactante da marca CarvoTrack
          */}
          <section className="w-full flex justify-center py-2 lg:py-6">
            <MemoProductionNucleus />
          </section>

          {/* 4. Painel de Avisos & Telemetria em Tempo Real */}
          <section>
            <OperationalAlerts />
          </section>

          {/* 5. Status dos Fornos e Impacto Ambiental */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <MemoFurnaceStatus />
            <EnvironmentalImpact period={period} />
          </section>

          {/* 6. Gráficos de Produção e Atividade Contínua (visão normal) */}
          {!isKioskMode && (
            <section className="grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8">
              <div className="xl:col-span-2">
                <ProductionChart />
              </div>
              <div className="xl:col-span-2">
                <MemoRealtimeActivity />
              </div>
            </section>
          )}

          {/* 7. Barra de Acesso Rápido aos Módulos (oculta na TV) */}
          {!isKioskMode && (
            <section className="pt-2">
              <MemoQuickActionsBar />
            </section>
          )}
        </>
      )}

      {/* Indicador do carrossel do Modo TV (seleção manual reinicia os 30 s) */}
      {isKioskMode && (
        <nav
          aria-label="Telas do Modo Sala de Controle"
          className="flex items-center justify-center gap-2"
        >
          {KIOSK_SLIDES.map((slide) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => selectKioskSlide(slide.id)}
              aria-current={kioskSlide === slide.id ? "true" : undefined}
              className={cn(
                "px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                kioskSlide === slide.id
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  : "bg-superficie border-madeira/50 text-texto-secundario hover:text-texto"
              )}
            >
              {slide.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
