"use client";

import Link from "next/link";
import { Flame, Scale, Trees, FileBarChart2, ChevronRight, Boxes } from "lucide-react";

export function QuickActionsBar() {
  const actions = [
    {
      title: "Telemetria de Fornos",
      description: "Curvas térmicas e controle individual de bateria",
      href: "/monitoramento",
      icon: Flame,
      color: "text-brasa",
      bg: "bg-brasa/10",
      border: "border-brasa/20",
    },
    {
      title: "Rendimento & Balança",
      description: "Pesagem bruta, tara, líquida e índice gravimétrico",
      href: "/rendimento",
      icon: Scale,
      color: "text-ambar",
      bg: "bg-ambar/10",
      border: "border-ambar/20",
    },
    {
      title: "Pátio & Madeira",
      description: "Controle de estoque de biomassa e rastreabilidade",
      href: "/madeira",
      icon: Trees,
      color: "text-verde-ambiental",
      bg: "bg-verde-ambiental/10",
      border: "border-verde-ambiental/20",
    },
    {
      title: "Relatórios & ESG",
      description: "Balanço de carbono, eficiência e exportação",
      href: "/relatorios",
      icon: FileBarChart2,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
          Acesso Rápido aos Módulos Operacionais
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              href={action.href}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-superficie hover:bg-superficie-elevada border border-madeira/50 hover:border-madeira-clara transition-all group shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${action.bg} border ${action.border} ${action.color} group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-texto group-hover:text-brasa transition-colors">
                    {action.title}
                  </span>
                  <span className="text-[11px] text-texto-secundario line-clamp-1 mt-0.5">
                    {action.description}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-texto-secundario group-hover:text-texto group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
