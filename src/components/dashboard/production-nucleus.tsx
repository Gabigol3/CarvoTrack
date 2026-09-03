"use client";

import { Leaf, Flame, Boxes, Settings2 } from "lucide-react";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";

const flameParticles = [
  { id: 1, left: "45%", width: 6, height: 12, delay: 0, duration: 1.6, x: -15, y: -80 },
  { id: 2, left: "50%", width: 8, height: 16, delay: 0.3, duration: 2.1, x: 5, y: -95 },
  { id: 3, left: "55%", width: 5, height: 10, delay: 0.7, duration: 1.4, x: 20, y: -70 },
  { id: 4, left: "48%", width: 7, height: 14, delay: 1.1, duration: 1.9, x: -8, y: -110 },
  { id: 5, left: "52%", width: 6, height: 11, delay: 1.5, duration: 1.7, x: 12, y: -85 },
  { id: 6, left: "46%", width: 7, height: 13, delay: 0.5, duration: 2.0, x: -25, y: -75 },
  { id: 7, left: "54%", width: 5, height: 9, delay: 0.9, duration: 1.5, x: 18, y: -90 },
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
      label: "RENDIMENTO",
      value: `${metrics.avgYieldPercentage.toFixed(1)}%`,
      change: "médio",
      icon: Leaf,
      angle: -60,
    },
    {
      label: "LOTES",
      value: String(metrics.activeLots),
      change: "ativos",
      icon: Boxes,
      angle: -10,
    },
    {
      label: "OPERAÇÃO",
      value: `${metrics.activeFurnaces}/${metrics.totalFurnaces}`,
      change: "fornos ativos",
      icon: Settings2,
      angle: 40,
    },
    {
      label: "FORNOS",
      value: String(metrics.activeFurnaces),
      change: "em pirólise",
      icon: Flame,
      angle: 90,
    },
    {
      label: "CO₂ REDUZIDO",
      value: `${co2Toneladas} t`,
      change: "estimado",
      icon: Leaf,
      angle: 140,
    },
  ];

  const isNormal = metrics.activeFurnaces > 0;

  return (
    <div className="relative flex flex-col lg:flex-row items-center justify-between w-full max-w-[1020px] mx-auto min-h-[460px] lg:min-h-[520px] select-none py-6 px-4">
      
      {/* Background Orbital Rings */}
      <div className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-24 pointer-events-none">
        <div className="w-[420px] h-[420px] lg:w-[500px] lg:h-[500px] rounded-full border border-madeira/30 animate-spin-slow opacity-60" />
        <div className="w-[320px] h-[320px] lg:w-[400px] lg:h-[400px] rounded-full border border-brasa/15" />
        <div className="w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] rounded-full bg-gradient-to-r from-brasa/5 via-ambar/10 to-transparent blur-3xl pointer-events-none" />
      </div>

      {/* Card Produção Acumulada (Posicionado à Esquerda) */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full lg:w-auto z-40 mb-6 lg:mb-0 lg:absolute lg:left-0 lg:top-1/2 lg:-translate-y-1/2"
      >
        <div className="flex flex-col items-start bg-superficie/95 backdrop-blur-xl p-6 lg:p-7 rounded-2xl border border-madeira/60 shadow-2xl max-w-full lg:max-w-[290px]">
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-brasa animate-pulse" />
            <span className="text-[11px] lg:text-xs font-bold uppercase tracking-[0.14em] text-texto-secundario">
              Produção Acumulada
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-4xl lg:text-5xl font-extrabold text-texto tracking-tight drop-shadow-md">
              {totalToneladas}
            </span>
            <span className="text-2xl lg:text-3xl text-brasa font-bold drop-shadow-md">t</span>
          </div>

          <p className="text-xs text-texto-secundario mt-1 mb-4 leading-relaxed">
            Volume total apurado e certificado em ciclos industriais concluídos.
          </p>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1B271A] border border-verde-ambiental/30 shadow-md">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isNormal ? "bg-verde-ambiental" : "bg-ambar"} opacity-75`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isNormal ? "bg-verde-ambiental" : "bg-ambar"}`} />
            </span>
            <span className={`text-[10px] lg:text-[11px] font-semibold uppercase tracking-wider ${isNormal ? "text-verde-ambiental" : "text-ambar"}`}>
              {isNormal ? "Operação normal" : "Aguardando operação"}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Central Orbital Logo */}
      <div className="relative flex items-center justify-center w-full lg:w-auto lg:ml-auto lg:mr-24 min-h-[300px]">
        <motion.div
          className="relative z-20 flex flex-col items-center justify-center w-[200px] h-[200px] lg:w-[260px] lg:h-[260px]"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          {/* Fire Particles */}
          <div className="absolute inset-0 overflow-visible pointer-events-none -z-10 mix-blend-screen opacity-70">
            {flameParticles.map((particle) => (
              <motion.div
                key={`flame-${particle.id}`}
                className="absolute bottom-10 left-1/2 rounded-full bg-gradient-to-t from-brasa to-ambar blur-[2px]"
                style={{
                  width: `${particle.width}px`,
                  height: `${particle.height}px`,
                  left: particle.left,
                }}
                initial={{
                  opacity: 0,
                  y: 0,
                  x: 0,
                  scale: 0.8,
                }}
                animate={{
                  opacity: [0, 0.75, 0],
                  y: particle.y,
                  x: particle.x,
                  scale: [1, 0.3],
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

          <img
            src="/logo.png"
            alt="CarvoTrack Logo Oficial"
            className="w-40 h-40 lg:w-56 lg:h-56 object-contain drop-shadow-[0_0_25px_rgba(200,107,50,0.65)] z-20"
          />
        </motion.div>

        {/* Orbiting Cards (Desktop) */}
        <div className="hidden lg:block absolute inset-0 pointer-events-none">
          {orbits.map((orbit, index) => {
            const rad = (orbit.angle * Math.PI) / 180;
            const radius = 220;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;
            const Icon = orbit.icon;

            return (
              <motion.div
                key={orbit.label}
                className="absolute left-1/2 top-1/2 -ml-[90px] -mt-[38px] w-[180px] pointer-events-auto"
                initial={{ opacity: 0, x: 0, y: 0 }}
                animate={{ opacity: 1, x, y }}
                transition={{ duration: 0.8, delay: 0.15 + index * 0.08, ease: "easeOut" }}
              >
                <svg
                  className="absolute top-1/2 left-1/2 -z-10 overflow-visible"
                  style={{ transform: `translate(-50%, -50%) rotate(${orbit.angle + 180}deg)` }}
                >
                  <line x1="0" y1="0" x2={radius - 130} y2="0" stroke="#30251C" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx={radius - 130} cy="0" r="2.5" fill="#C86B32" opacity="0.8" />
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
                      <span className="text-[11px] font-medium text-texto-secundario">
                        {orbit.change}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Mobile Orbiting Cards Grid */}
      <div className="lg:hidden grid grid-cols-2 gap-3 w-full mt-4">
        {orbits.slice(0, 4).map((orbit) => {
          const Icon = orbit.icon;
          return (
            <div
              key={orbit.label}
              className="flex items-center gap-2.5 bg-superficie/90 backdrop-blur-sm border border-madeira/70 rounded-xl p-3 shadow-lg"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-superficie-elevada border border-madeira/50">
                <Icon className="w-3.5 h-3.5 text-brasa" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] uppercase tracking-wider text-texto-secundario font-semibold truncate">
                  {orbit.label}
                </span>
                <span className="text-sm font-bold text-texto truncate">{orbit.value}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
