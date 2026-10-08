"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { useSystemSettings } from "@/lib/system-settings";
import { PageHeader } from "@/components/shared/page-header";
import type { Furnace } from "@/types/furnace";
import { ArrowLeft, Save, Flame, Settings } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";

const UNIT_OPTIONS = [
  { id: "unit_001", name: "Unidade Matriz" },
  { id: "unit_002", name: "Filial Norte" },
  { id: "unit_003", name: "Filial Sul" },
];

const FURNACE_MODELS = [
  "Tradicional Superfície",
  "Rabo de Quente",
  "Cilíndrico Metálico",
  "Forno Retangular",
];

const FURNACE_TYPES = ["Alvenaria", "Metálico", "Híbrido"];

export default function NovoFornoPage() {
  const router = useRouter();
  const { furnaces, addFurnace } = useData();
  const { furnaceConfig } = useSystemSettings();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    name: "",
    unitId: "unit_001",
    capacityKg: String(furnaceConfig.defaultCapacityKg || "45000"),
    model: FURNACE_MODELS[0],
    type: FURNACE_TYPES[0],
  });

  useEffect(() => {
    if (furnaceConfig.defaultCapacityKg && !form.capacityKg) {
      setForm((prev) => ({ ...prev, capacityKg: String(furnaceConfig.defaultCapacityKg) }));
    }
  }, [furnaceConfig.defaultCapacityKg, form.capacityKg]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const nextCode = `F-${String(furnaces.length + 1).padStart(3, "0")}`;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Informe o nome do forno";
    if (!form.capacityKg || Number(form.capacityKg) <= 0) errs.capacityKg = "Informe a capacidade em kg";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));

    const unitName = UNIT_OPTIONS.find((u) => u.id === form.unitId)?.name ?? "Unidade Matriz";
    const now = new Date().toISOString();
    const id = `forno_${Date.now()}`;

    const newFurnace: Furnace = {
      id,
      name: form.name.trim(),
      code: nextCode,
      unitId: form.unitId,
      unitName,
      location: unitName,
      model: form.model,
      type: form.type,
      capacityKg: Number(form.capacityKg),
      status: "available",
      currentTemperature: 28,
      targetTemperature: null,
      currentBatchCode: null,
      currentLotId: null,
      progressPercentage: 0,
      currentStage: null,
      operationStartedAt: null,
      estimatedCompletionAt: null,
      operatorName: null,
      sensorOnline: true,
      lastSensorUpdate: now,
      sensorIds: [],
      totalBatches: 0,
      createdAt: now,
    };

    const ok = await addFurnace(newFurnace);
    if (ok) {
      showToast(`Forno ${newFurnace.name} (${newFurnace.code}) cadastrado e salvo no banco de dados!`, "success");
    } else {
      showToast(`Forno ${newFurnace.name} salvo.`, "success");
    }
    router.push("/fornos");
  };

  const inputClass =
    "w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-3 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors";
  const labelClass =
    "text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block";

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12 max-w-2xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-3">
        <Link
          href="/fornos"
          className="flex items-center gap-1.5 text-sm text-texto-secundario hover:text-texto transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Fornos
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brasa/10 border border-brasa/20">
          <Flame className="w-6 h-6 text-brasa" />
        </div>
        <PageHeader
          title="Novo Forno"
          description="Cadastre um novo forno na unidade industrial seguindo os parâmetros da gerência."
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Identificação e Capacidade
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nome do Forno *</label>
              <input
                type="text"
                value={form.name}
                onChange={set("name")}
                placeholder="Ex: Forno 09"
                className={cn(inputClass, errors.name && "border-red-500/50")}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className={labelClass}>Código (automático)</label>
              <input
                type="text"
                value={nextCode}
                readOnly
                className={cn(inputClass, "opacity-60 cursor-not-allowed")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Unidade Industrial *</label>
              <select value={form.unitId} onChange={set("unitId")} className={inputClass}>
                {UNIT_OPTIONS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Capacidade em Carga (kg) *</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={form.capacityKg}
                onChange={set("capacityKg")}
                placeholder="Ex: 45000"
                className={cn(inputClass, errors.capacityKg && "border-red-500/50")}
              />
              {errors.capacityKg && <p className="text-xs text-red-400 mt-1">{errors.capacityKg}</p>}
              <p className="text-[10px] text-texto-secundario mt-1 flex items-center gap-1">
                <Settings className="w-3 h-3 text-brasa" />
                Padrão sugerido nas configurações: {furnaceConfig.defaultCapacityKg.toLocaleString("pt-BR")} kg
              </p>
            </div>
          </div>
        </div>

        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Especificações Técnicas
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Modelo Construtivo</label>
              <select value={form.model} onChange={set("model")} className={inputClass}>
                {FURNACE_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Tipo de Material</label>
              <select value={form.type} onChange={set("type")} className={inputClass}>
                {FURNACE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/fornos"
            className="flex-1 flex items-center justify-center px-4 py-3 rounded-xl bg-superficie border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-all"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brasa text-carvao-profundo text-sm font-bold hover:bg-brasa/90 disabled:opacity-50 transition-all shadow-lg shadow-brasa/20 cursor-pointer"
          >
            {saving ? (
              <span className="h-4 w-4 rounded-full border-2 border-carvao-profundo border-t-transparent animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Cadastrando..." : "Cadastrar Forno"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
