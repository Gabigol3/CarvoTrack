"use client";

import { Radio, PlusCircle, Scale, Calendar } from "lucide-react";
import Link from "next/link";
import { useData } from "@/contexts/data-context";

export function DashboardHeader() {
  const { metrics } = useData();

  const todayFormatted = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-madeira/30">
      <div>
        <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-superficie border border-madeira/50 text-[11px] font-medium text-texto-secundario">
            <span className="w-1.5 h-1.5 rounded-full bg-brasa" />
            Unidade Matriz • Setores A, B e C
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1B271A] border border-verde-ambiental/30 text-[11px] font-medium text-verde-ambiental">
            <Radio className="w-3 h-3 animate-pulse" />
            <span>Telemetria Online</span>
          </div>
        </div>

        <h1 className="text-2xl lg:text-3xl font-bold text-texto tracking-tight flex items-center gap-2">
          Centro de Operações
        </h1>
        
        <p className="text-xs text-texto-secundario capitalize flex items-center gap-1.5 mt-0.5">
          <Calendar className="w-3.5 h-3.5 text-madeira-clara" />
          {todayFormatted} • Turno Contínuo
        </p>
      </div>

      {/* Ações Rápidas do Header */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <Link
          href="/rendimento"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-superficie hover:bg-superficie-elevada border border-madeira/50 text-xs font-semibold text-texto transition-all hover:border-madeira-clara shadow-sm"
        >
          <Scale className="w-4 h-4 text-ambar" />
          <span>Lançar Pesagem</span>
        </Link>

        <Link
          href="/lotes"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-brasa to-brasa/90 hover:from-brasa/90 hover:to-brasa text-fundo font-bold text-xs shadow-lg shadow-brasa/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <PlusCircle className="w-4 h-4 text-fundo" />
          <span>Novo Lote</span>
        </Link>
      </div>
    </div>
  );
}
