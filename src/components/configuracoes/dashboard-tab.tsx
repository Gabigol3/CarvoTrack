"use client";

import { motion } from "framer-motion";
import { Factory, Users, Package, AlertTriangle, PenTool, HardDrive, Cpu } from "lucide-react";
import { useData } from "@/contexts/data-context";

export function DashboardTab() {
  const { furnaces, lots, isHydrated } = useData();

  const activeFurnaces = furnaces.filter((f) => 
    ["carbonization", "drying", "cooling", "loading", "producing"].includes(f.status)
  ).length;

  const maintenanceFurnaces = furnaces.filter((f) => 
    ["maintenance", "manutencao"].includes(f.status)
  ).length;

  const activeLots = lots.filter((l) => l.status === "carbonization").length;

  const stats = [
    {
      label: "Fornos cadastrados",
      value: isHydrated ? `${furnaces.length}` : "...",
      subtitle: `${activeFurnaces} em operação`,
      icon: Factory,
      color: "text-brasa",
      bg: "bg-brasa/10",
    },
    {
      label: "Lotes em carbonização",
      value: isHydrated ? `${activeLots}` : "...",
      subtitle: `${lots.length} lotes totais`,
      icon: Package,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Fornos em manutenção",
      value: isHydrated ? `${maintenanceFurnaces}` : "...",
      subtitle: "Inspeção preventiva",
      icon: PenTool,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      label: "Usuários autorizados",
      value: "5",
      subtitle: "Sessões ativas no turno",
      icon: Users,
      color: "text-verde-ambiental",
      bg: "bg-verde-ambiental/10",
    },
    {
      label: "Alertas operacionais",
      value: "0",
      subtitle: "Nenhuma anomalia crítica",
      icon: AlertTriangle,
      color: "text-ambar",
      bg: "bg-ambar/10",
    },
    {
      label: "Último backup local",
      value: "Automático",
      subtitle: "Sincronizado via LocalStorage",
      icon: HardDrive,
      color: "text-texto",
      bg: "bg-superficie-elevada",
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Resumo do Sistema</h2>
        <p className="text-sm text-texto-secundario mt-1">Visão geral em tempo real do status da plataforma e ativos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-superficie-elevada border border-madeira/30 rounded-xl p-4 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color} shrink-0`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-texto-secundario font-medium">{stat.label}</p>
              <p className="text-lg font-bold text-texto">{stat.value}</p>
              <p className="text-[11px] text-texto-secundario/80 mt-0.5">{stat.subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-6 bg-superficie-elevada/50 border border-madeira/30 rounded-xl flex items-center justify-between">
        <div>
          <h3 className="font-bold text-texto">CarvoTrack OS</h3>
          <p className="text-xs text-texto-secundario">Versão 2.4.1 (Stable Build) &bull; Next.js 16 + React 19</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-verde-ambiental/10 border border-verde-ambiental/20 rounded-full text-verde-ambiental text-xs font-bold">
          <Cpu className="w-3.5 h-3.5" />
          Sistema Operante
        </div>
      </div>
    </motion.div>
  );
}
