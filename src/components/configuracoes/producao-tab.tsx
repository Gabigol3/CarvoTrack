"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, TrendingUp, BarChart4 } from "lucide-react";
import { showToast } from "@/lib/toast";
import { STORAGE_KEYS, notifySettingsUpdated } from "@/lib/system-settings";

const STORAGE_KEY = STORAGE_KEYS.TARGETS;

interface ProductionConfig {
  dailyTargetKg: number;
  weeklyTargetKg: number;
  monthlyTargetKg: number;
  minYieldPct: number;
  maxCycleHours: number;
  minCycleHours: number;
}

const DEFAULT_CONFIG: ProductionConfig = {
  dailyTargetKg: 25000,
  weeklyTargetKg: 175000,
  monthlyTargetKg: 700000,
  minYieldPct: 30.0,
  maxCycleHours: 240,
  minCycleHours: 168,
};

export function ProducaoTab() {
  const [form, setForm] = useState<ProductionConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setForm(JSON.parse(stored));
      }
    } catch {
      // Ignorar erro
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      notifySettingsUpdated();
      showToast("Parâmetros de produção e metas salvos com sucesso!", "success");
    } catch {
      showToast("Erro ao salvar parâmetros.", "error");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Parâmetros de Produção e KPIs</h2>
        <p className="text-sm text-texto-secundario mt-1">
          Defina as metas e métricas ideais para alimentar os dashboards de rendimento e controle de baterias.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-texto-secundario" /> Metas de Produção (Carvão)
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Meta Diária (kg)</label>
                <input
                  type="number"
                  value={form.dailyTargetKg}
                  onChange={(e) => setForm({ ...form, dailyTargetKg: Number(e.target.value) })}
                  className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Meta Semanal (kg)</label>
                <input
                  type="number"
                  value={form.weeklyTargetKg}
                  onChange={(e) => setForm({ ...form, weeklyTargetKg: Number(e.target.value) })}
                  className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-texto-secundario">Meta Mensal (kg)</label>
                <input
                  type="number"
                  value={form.monthlyTargetKg}
                  onChange={(e) => setForm({ ...form, monthlyTargetKg: Number(e.target.value) })}
                  className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
              <BarChart4 className="w-4 h-4 text-texto-secundario" /> Indicadores de Eficiência
            </h3>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Eficiência Gravimétrica Mínima (%)</label>
              <input
                type="number"
                step="0.1"
                value={form.minYieldPct}
                onChange={(e) => setForm({ ...form, minYieldPct: Number(e.target.value) })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Tempo Máx. Ciclo (Horas)</label>
                <input
                  type="number"
                  value={form.maxCycleHours}
                  onChange={(e) => setForm({ ...form, maxCycleHours: Number(e.target.value) })}
                  className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Tempo Mín. Ciclo (Horas)</label>
                <input
                  type="number"
                  value={form.minCycleHours}
                  onChange={(e) => setForm({ ...form, minCycleHours: Number(e.target.value) })}
                  className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-madeira/30 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-brasa text-carvao-profundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98"
          >
            <Save className="w-4 h-4" />
            Salvar Parâmetros
          </button>
        </div>
      </form>
    </motion.div>
  );
}


