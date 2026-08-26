"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

interface ComingSoonPageProps {
  title: string;
  description: string;
  icon: LucideIcon;
  features?: string[];
}

export function ComingSoonPage({ title, description, icon: Icon, features }: ComingSoonPageProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Icon with glow */}
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-brasa/20 blur-2xl scale-150" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-superficie-elevada border border-madeira/50">
          <Icon className="w-10 h-10 text-brasa" />
        </div>
      </div>

      {/* Text */}
      <div className="flex flex-col gap-3 max-w-md">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ambar/10 border border-ambar/20 mx-auto">
          <span className="h-1.5 w-1.5 rounded-full bg-ambar animate-pulse" />
          <span className="text-xs font-semibold text-ambar uppercase tracking-wider">Em Desenvolvimento</span>
        </div>
        <h1 className="text-3xl font-black text-texto tracking-tight">{title}</h1>
        <p className="text-sm text-texto-secundario leading-relaxed">{description}</p>
      </div>

      {/* Features coming soon */}
      {features && features.length > 0 && (
        <div className="flex flex-col gap-3 max-w-sm w-full">
          <p className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">O que virá por aí</p>
          <div className="flex flex-col gap-2">
            {features.map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="flex items-center gap-3 p-3 bg-superficie rounded-xl border border-madeira/50 text-left"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brasa/50 shrink-0" />
                <span className="text-sm text-texto-secundario">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
