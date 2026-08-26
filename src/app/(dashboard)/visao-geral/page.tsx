import { ProductionNucleus } from "@/components/dashboard/production-nucleus";
import { FurnaceStatus } from "@/components/dashboard/furnace-status";
import { EnvironmentalImpact } from "@/components/dashboard/environmental-impact";
import { ProductionChart } from "@/components/dashboard/production-chart";
import { RealtimeActivity } from "@/components/dashboard/realtime-activity";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { OperationalRibbon } from "@/components/dashboard/operational-ribbon";
import { OperationalAlerts } from "@/components/dashboard/operational-alerts";
import { QuickActionsBar } from "@/components/dashboard/quick-actions-bar";

export default function VisaoGeralPage() {
  return (
    <div className="flex flex-col gap-8 lg:gap-10 pb-12">
      {/* 1. Header Operacional da Planta */}
      <DashboardHeader />

      {/* 2. Ribbon de Indicadores Operacionais */}
      <OperationalRibbon />

      {/* 
        3. Elemento Central Orbital
        Mantendo a estética única e impactante da marca CarvoTrack
      */}
      <section className="w-full flex justify-center py-2 lg:py-6">
        <ProductionNucleus />
      </section>

      {/* 4. Painel de Avisos & Telemetria em Tempo Real */}
      <section>
        <OperationalAlerts />
      </section>

      {/* 
        5. Status dos Fornos e Impacto Ambiental
      */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <FurnaceStatus />
        <EnvironmentalImpact />
      </section>

      {/* 
        6. Gráficos de Produção e Atividade Contínua
      */}
      <section className="grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8">
        <div className="xl:col-span-2">
          <ProductionChart />
        </div>
        <div className="xl:col-span-2">
          <RealtimeActivity />
        </div>
      </section>

      {/* 7. Barra de Acesso Rápido aos Módulos */}
      <section className="pt-2">
        <QuickActionsBar />
      </section>
    </div>
  );
}

