"use client";

import { motion } from "framer-motion";
import { Factory, TreePine, Users, Package, AlertTriangle, PenTool, HardDrive, Cpu } from "lucide-react";

export function DashboardTab() {
  const stats = [
    { label: "Fornos cadastrados", value: "8", icon: Factory, color: "text-brasa", bg: "bg-brasa/10" },
    { label: "Lotes ativos", value: "12", icon: Package, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Usuários ativos", value: "5", icon: Users, color: "text-verde-ambiental", bg: "bg-verde-ambiental/10" },
    { label: "Alertas pendentes", value: "2", icon: AlertTriangle, color: "text-ambar", bg: "bg-ambar/10" },
    { label: "Fornos em manutenção", value: "1", icon: PenTool, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Último backup", value: "Hoje, 03:00", icon: HardDrive, color: "text-texto", bg: "bg-superficie-elevada" },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Resumo do Sistema</h2>
        <p className="text-sm text-texto-secundario mt-1">Visão geral do status atual da plataforma.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-superficie-elevada border border-madeira/30 rounded-xl p-4 flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-texto-secundario font-medium">{stat.label}</p>
              <p className="text-lg font-bold text-texto">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-6 bg-superficie-elevada/50 border border-madeira/30 rounded-xl flex items-center justify-between">
        <div>
          <h3 className="font-bold text-texto">CarvoTrack OS</h3>
          <p className="text-xs text-texto-secundario">Versão 2.4.1 (Stable Build)</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-verde-ambiental/10 border border-verde-ambiental/20 rounded-full text-verde-ambiental text-xs font-bold">
          <Cpu className="w-3.5 h-3.5" />
          Sistema Operante
        </div>
      </div>
    </motion.div>
  );
}
