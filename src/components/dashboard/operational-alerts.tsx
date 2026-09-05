"use client";

import { useData } from "@/contexts/data-context";
import { Flame, Snowflake, Sparkles, ChevronRight, Activity } from "lucide-react";
import Link from "next/link";

export function OperationalAlerts() {
  const { furnaces, metrics } = useData();

  const activeFurnace = furnaces.find((f) => f.status === "carbonization" || f.status === "producing");
  const coolingFurnace = furnaces.find((f) => f.status === "cooling");

  const alerts = [
    {
      id: "alert-1",
      icon: Flame,
      iconColor: "text-brasa",
      bgColor: "bg-brasa/10",
      borderColor: "border-brasa/30",
      title: activeFurnace
        ? `${activeFurnace.name} • Pirólise Ativa`
        : "Bateria de Fornos • Operação Normal",
      description: activeFurnace
        ? `Operando a ${activeFurnace.currentTemperature ?? 400}°C sob supervisão de ${activeFurnace.operatorName ?? "Operador de Turno"}.`
        : `${metrics.activeFurnaces} de ${metrics.totalFurnaces} fornos em operação. Parâmetros dentro da normalidade.`,
      time: "Agora",
      link: activeFurnace ? `/fornos/${activeFurnace.id}` : "/fornos",
    },
    {
      id: "alert-2",
      icon: coolingFurnace ? Snowflake : Activity,
      iconColor: "text-sky-400",
      bgColor: "bg-sky-500/10",
      borderColor: "border-sky-500/30",
      title: coolingFurnace
        ? `${coolingFurnace.name} • Fase de Resfriamento`
        : "Telemetria & Sensores",
      description: coolingFurnace
        ? `Temperatura atual em ${coolingFurnace.currentTemperature ?? 120}°C com estabilização térmica em andamento.`
        : `${metrics.activeSensors} sensores ativos reportando dados em tempo real.`,
      time: "Ao vivo",
      link: "/monitoramento",
    },
    {
      id: "alert-3",
      icon: Sparkles,
      iconColor: "text-verde-ambiental",
      bgColor: "bg-verde-ambiental/10",
      borderColor: "border-verde-ambiental/30",
      title: "Eficiência Ecológica & ESG",
      description: `Estimativa de ${(metrics.co2ReducedKg / 1000).toFixed(0)} toneladas de CO₂ mitigado com índice médio de ${metrics.avgYieldPercentage.toFixed(1)}%.`,
      time: "Ciclo Atual",
      link: "/relatorios",
    },
  ];

  return (
    <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-verde-ambiental opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-verde-ambiental" />
          </span>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            Painel de Avisos & Telemetria em Tempo Real
          </h3>
        </div>
        <Link
          href="/monitoramento"
          className="text-xs font-medium text-texto-secundario hover:text-brasa transition-colors inline-flex items-center gap-1"
        >
          <span>Painel Completo</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {alerts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.link}
              className="flex flex-col justify-between p-3.5 rounded-xl bg-superficie-elevada/50 hover:bg-superficie-elevada border border-madeira/40 hover:border-madeira-clara/60 transition-all group cursor-pointer shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.bgColor} border ${item.borderColor} ${item.iconColor}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-texto group-hover:text-brasa transition-colors">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-texto-secundario mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-madeira/20 flex items-center justify-between text-[10px] text-texto-secundario">
                <span>{item.time}</span>
                <span className="text-brasa font-semibold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5">
                  Ver detalhes &rarr;
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
