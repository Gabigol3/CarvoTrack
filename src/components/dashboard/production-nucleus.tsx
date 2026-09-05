"use client";

import Image from "next/image";
import { Leaf, Flame, Boxes, BarChart3, Settings2 } from "lucide-react";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";

const FLAME_PARTICLES = [
  { id: 0, width: 6, height: 10, x: -24, delay: 0.1, duration: 1.8, endY: -90, endX: -32, scaleEnd: 0.3 },
  { id: 1, width: 8, height: 14, x: -12, delay: 0.4, duration: 2.2, endY: -110, endX: -18, scaleEnd: 0.4 },
  { id: 2, width: 5, height: 9,  x: 0,   delay: 0.8, duration: 1.6, endY: -80, endX: 6, scaleEnd: 0.2 },
  { id: 3, width: 7, height: 12, x: 14,  delay: 0.2, duration: 2.0, endY: -100, endX: 20, scaleEnd: 0.5 },
  { id: 4, width: 6, height: 10, x: 26,  delay: 0.6, duration: 1.9, endY: -95, endX: 34, scaleEnd: 0.3 },
  { id: 5, width: 9, height: 16, x: -18, delay: 1.1, duration: 2.4, endY: -120, endX: -26, scaleEnd: 0.4 },
  { id: 6, width: 5, height: 8,  x: 8,   delay: 1.4, duration: 1.7, endY: -85, endX: 12, scaleEnd: 0.2 },
  { id: 7, width: 7, height: 11, x: -6,  delay: 0.9, duration: 2.1, endY: -105, endX: -8, scaleEnd: 0.3 },
  { id: 8, width: 8, height: 13, x: 20,  delay: 1.3, duration: 2.3, endY: -115, endX: 28, scaleEnd: 0.4 },
  { id: 9, width: 6, height: 10, x: -28, delay: 1.6, duration: 1.8, endY: -90, endX: -38, scaleEnd: 0.3 },
  { id: 10, width: 7, height: 12, x: 4,   delay: 0.5, duration: 2.0, endY: -98, endX: 8, scaleEnd: 0.4 },
  { id: 11, width: 5, height: 9,  x: -10, delay: 1.8, duration: 1.6, endY: -82, endX: -14, scaleEnd: 0.2 },
];

export function ProductionNucleus() {
  const { metrics, lots } = useData();

  // Total produção finalizada (kg → toneladas)
  const totalCompletedKg = lots
    .filter((l) => l.status === "completed" && l.finalWeightKg !== null)
    .reduce((acc, l) => acc + (l.finalWeightKg ?? 0), 0);
  const totalToneladas = (totalCompletedKg / 1000).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const co2Toneladas = (metrics.co2ReducedKg / 1000).toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  const orbits = [
    {
      label: "PRODUÇÃO",
      value: `${totalToneladas} t`,
      change: "acumulado",
      isChangeAmber: false,
      icon: BarChart3,
      angle: -90,
    },
    {
      label: "RENDIMENTO",
      value: `${metrics.avgYieldPercentage.toFixed(1)}%`,
      change: "médio",
      icon: Leaf,
      angle: -30,
    },
    {
      label: "LOTES",
      value: String(metrics.activeLots),
      change: "ativos",
      icon: Boxes,
      angle: 30,
    },
    {
      label: "OPERAÇÃO",
      value: `${metrics.activeFurnaces}/${metrics.totalFurnaces}`,
      change: "fornos ativos",
      icon: Settings2,
      angle: 90,
    },
    {
      label: "CO₂ REDUZIDO",
      value: `${co2Toneladas} t`,
      change: "estimado",
      icon: Leaf,
      angle: 150,
    },
    {
      label: "FORNOS",
      value: String(metrics.activeFurnaces),
      change: "em operação",
      icon: Flame,
      angle: 210,
    },
  ];

  return (
    <div className="relative flex items-center justify-center w-full max-w-[960px] mx-auto min-h-[480px] lg:min-h-[540px] select-none py-6">
      {/* Background Orbital Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[460px] h-[460px] lg:w-[540px] lg:h-[540px] rounded-full border border-madeira/30 animate-spin-slow opacity-60" />
        <div className="w-[360px] h-[360px] lg:w-[420px] lg:h-[420px] rounded-full border border-brasa/15" />
        <div className="w-[300px] h-[300px] lg:w-[380px] lg:h-[380px] rounded-full bg-gradient-to-r from-brasa/5 via-ambar/10 to-transparent blur-3xl pointer-events-none" />
      </div>

      {/* Central Elements */}
      <motion.div
        className="relative z-20 flex flex-col items-center justify-center w-[230px] h-[230px] lg:w-[290px] lg:h-[290px]"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        {/* Fire Particles Refinadas e Determinísticas */}
        <div className="absolute inset-0 overflow-visible pointer-events-none -z-10 mix-blend-screen opacity-70">
          {FLAME_PARTICLES.map((particle) => (
            <motion.div
              key={`flame-${particle.id}`}
              className="absolute bottom-12 left-1/2 rounded-full bg-gradient-to-t from-brasa to-ambar blur-[2px]"
              style={{
                width: `${particle.width}px`,
                height: `${particle.height}px`,
              }}
              initial={{
                opacity: 0,
                y: 0,
                x: particle.x,
                scale: 0.8,
              }}
              animate={{
                opacity: [0, 0.7, 0],
                y: particle.endY,
                x: particle.endX,
                scale: [1, particle.scaleEnd],
              }}
              transition={{
                duration: particle.duration,
                repeat: Infinity,
                delay: particle.delay,
                ease: "easeOut",
              }}
            />
          ))}
        </div>

        <Image
          src="/logo.png"
          alt="CarvoTrack Logo Oficial"
          width={256}
          height={256}
          className="w-48 h-48 lg:w-64 lg:h-64 object-contain drop-shadow-[0_0_20px_rgba(200,107,50,0.6)] z-20"
          priority
        />
      </motion.div>

      {/* Orbiting Cards (Desktop) */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none">
        {orbits.map((orbit, index) => {
          const rad = (orbit.angle * Math.PI) / 180;
          const radius = 235;
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          const Icon = orbit.icon;

          return (
            <motion.div
              key={orbit.label}
              className="absolute left-1/2 top-1/2 -ml-[95px] -mt-[42px] w-[190px] pointer-events-auto"
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, x, y }}
              transition={{ duration: 0.8, delay: 0.15 + index * 0.08, ease: "easeOut" }}
            >
              <svg
                className="absolute top-1/2 left-1/2 -z-10 overflow-visible"
                style={{ transform: `translate(-50%, -50%) rotate(${orbit.angle + 180}deg)` }}
              >
                <line x1="0" y1="0" x2={radius - 145} y2="0" stroke="#30251C" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={radius - 145} cy="0" r="2.5" fill="#C86B32" opacity="0.8" />
              </svg>

              <div className="flex items-center gap-3 bg-superficie/90 backdrop-blur-sm border border-madeira/70 rounded-xl p-3 shadow-xl hover:border-madeira-clara hover:bg-superficie-elevada transition-all cursor-default">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-superficie-elevada border border-madeira/50">
                  <Icon className="w-4 h-4 text-brasa" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-texto-secundario font-semibold">
                    {orbit.label}
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-texto tracking-tight">{orbit.value}</span>
                    <span className={`text-[11px] font-medium ${orbit.isChangeAmber ? "text-amber-500" : "text-texto-secundario"}`}>
                      {orbit.change}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile Orbiting Cards */}
      <div className="lg:hidden absolute inset-0 pointer-events-none">
        {orbits.slice(0, 4).map((orbit, index) => {
          const mobileAngles = [-90, 0, 90, 180];
          const rad = (mobileAngles[index] * Math.PI) / 180;
          const radius = 150;
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          const Icon = orbit.icon;

          return (
            <motion.div
              key={orbit.label}
              className="absolute left-1/2 top-1/2 -ml-[65px] -mt-[30px] w-[130px] pointer-events-auto"
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, x, y }}
              transition={{ duration: 0.6, delay: 0.1 + index * 0.1, ease: "easeOut" }}
            >
              <div className="flex flex-col items-center bg-superficie/90 backdrop-blur-sm border border-madeira/70 rounded-xl p-2 shadow-lg">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Icon className="w-3 h-3 text-brasa" />
                  <span className="text-[9px] uppercase tracking-wider text-texto-secundario font-semibold">
                    {orbit.label}
                  </span>
                </div>
                <span className="text-xs font-bold text-texto">{orbit.value}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
