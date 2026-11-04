"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Save,
  Flame,
  ThermometerSun,
  Clock,
  RotateCcw,
} from "lucide-react";
import { showToast } from "@/lib/toast";

interface FurnaceConfig {
  idealTemp: number;
  maxTemp: number;
  coolingEndTemp: number;
  dryingHours: number;
  carbonizationHours: number;
  coolingHours: number;
  defaultCapacityKg: number;
  preventiveMaintenanceInterval: number;
  preventiveAlertAdvance: number;
}

const DEFAULT_FURNACE_CONFIG: FurnaceConfig = {
  idealTemp: 450,
  maxTemp: 550,
  coolingEndTemp: 60,
  dryingHours: 24,
  carbonizationHours: 72,
  coolingHours: 120,
  defaultCapacityKg: 45000,
  preventiveMaintenanceInterval: 50,
  preventiveAlertAdvance: 5,
};

export function FornosTab() {
  const [config, setConfig] = useState<FurnaceConfig>(DEFAULT_FURNACE_CONFIG);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("carvotrack_furnace_params");
      if (stored) {
        setConfig(JSON.parse(stored));
      }
    } catch {
      // Ignorar erro de parse
    }
  }, []);

  const handleChange = (key: keyof FurnaceConfig, value: number) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveParams = () => {
    try {
      localStorage.setItem("carvotrack_furnace_params", JSON.stringify(config));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("carvotrack_settings_updated"));
      }
      showToast("Parâmetros operacionais dos fornos salvos com sucesso!", "success");
    } catch {
      showToast("Erro ao salvar parâmetros.", "error");
    }
  };

  const handleReset = () => {
    if (window.confirm("Deseja restaurar todos os parâmetros para os valores padrão de fábrica?")) {
      setConfig(DEFAULT_FURNACE_CONFIG);
      try {
        localStorage.setItem("carvotrack_furnace_params", JSON.stringify(DEFAULT_FURNACE_CONFIG));
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("carvotrack_settings_updated"));
        }
      } catch {
        // ignore
      }
      showToast("Parâmetros restaurados para o padrão.", "info");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* ── PARÂMETROS OPERACIONAIS GERAIS ── */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-texto">Parâmetros Operacionais dos Fornos</h2>
            <p className="text-sm text-texto-secundario mt-1">
              Defina os limiares térmicos, tempos médios de ciclo e metas de manutenção preventiva da bateria.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveParams}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brasa text-carvao-profundo font-bold text-sm shadow-md hover:bg-brasa/90 transition-all cursor-pointer self-start sm:self-auto"
          >
            <Save className="w-4 h-4" />
            Salvar Parâmetros
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 bg-superficie-elevada border border-madeira/30 rounded-xl space-y-4">
            <div className="flex items-center gap-2 mb-2 text-brasa border-b border-madeira/30 pb-2">
              <ThermometerSun className="w-5 h-5" />
              <h3 className="font-bold">Limites de Temperatura</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Temperatura Ideal (°C)</label>
                <input
                  type="number"
                  value={config.idealTemp}
                  onChange={(e) => handleChange("idealTemp", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Temperatura Máxima (°C)</label>
                <input
                  type="number"
                  value={config.maxTemp}
                  onChange={(e) => handleChange("maxTemp", Number(e.target.value))}
                  className="bg-fundo border border-red-500/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-red-500"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Temperatura de Fim de Resfriamento (°C)</label>
              <input
                type="number"
                value={config.coolingEndTemp}
                onChange={(e) => handleChange("coolingEndTemp", Number(e.target.value))}
                className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
          </div>

          <div className="p-5 bg-superficie-elevada border border-madeira/30 rounded-xl space-y-4">
            <div className="flex items-center gap-2 mb-2 text-verde-ambiental border-b border-madeira/30 pb-2">
              <Clock className="w-5 h-5" />
              <h3 className="font-bold">Tempos Padrões (Horas)</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Secagem Média (h)</label>
                <input
                  type="number"
                  value={config.dryingHours}
                  onChange={(e) => handleChange("dryingHours", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Carbonização (h)</label>
                <input
                  type="number"
                  value={config.carbonizationHours}
                  onChange={(e) => handleChange("carbonizationHours", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5 col-span-2">
                <label className="text-xs font-semibold text-texto-secundario">Resfriamento Estipulado (h)</label>
                <input
                  type="number"
                  value={config.coolingHours}
                  onChange={(e) => handleChange("coolingHours", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
            </div>
          </div>

          <div className="p-5 bg-superficie-elevada border border-madeira/30 rounded-xl space-y-4 lg:col-span-2">
            <div className="flex items-center gap-2 mb-2 text-ambar border-b border-madeira/30 pb-2">
              <Flame className="w-5 h-5" />
              <h3 className="font-bold">Manutenção e Capacidade Padrão</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Capacidade Padrão (kg)</label>
                <input
                  type="number"
                  value={config.defaultCapacityKg}
                  onChange={(e) => handleChange("defaultCapacityKg", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Intervalo de Preventiva (Lotes)</label>
                <input
                  type="number"
                  value={config.preventiveMaintenanceInterval}
                  onChange={(e) => handleChange("preventiveMaintenanceInterval", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Alerta Prévio (Lotes)</label>
                <input
                  type="number"
                  value={config.preventiveAlertAdvance}
                  onChange={(e) => handleChange("preventiveAlertAdvance", Number(e.target.value))}
                  className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-texto-secundario hover:text-texto transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar padrões de fábrica
          </button>
        </div>
      </div>
    </motion.div>
  );
}
