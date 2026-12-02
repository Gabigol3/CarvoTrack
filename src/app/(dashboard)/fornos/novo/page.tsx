"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { canManageFurnaces } from "@/lib/permissions";
import { useSystemSettings } from "@/lib/system-settings";
import { PageHeader } from "@/components/shared/page-header";
import type { Furnace } from "@/types/furnace";
import { ArrowLeft, Save, Flame, Settings, Sparkles } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import { ModernSelect } from "@/components/shared/modern-select";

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
  const { user } = useAuth();
  const { furnaces, addFurnace } = useData();
  const { furnaceConfig } = useSystemSettings();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user && !canManageFurnaces(user.role)) {
      showToast("Operadores não possuem permissão para cadastrar novos fornos.", "warning");
      router.replace("/fornos");
    }
  }, [user, router]);

  const [form, setForm] = useState({
    name: "",
    unitId: "unit_001",
    capacityKg: String(furnaceConfig.defaultCapacityKg || "45000"),
    maxTemperature: "500",
    model: FURNACE_MODELS[0],
    type: FURNACE_TYPES[0],
  });

  useEffect(() => {
    if (furnaceConfig.defaultCapacityKg && !form.capacityKg) {
      setForm((prev) => ({ ...prev, capacityKg: String(furnaceConfig.defaultCapacityKg) }));
    }
  }, [furnaceConfig.defaultCapacityKg, form.capacityKg]);

  const setField = (field: string, val: string) => {
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const nextCode = `F-${String(furnaces.length + 1).padStart(3, "0")}`;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Informe o nome do forno";
    if (!form.capacityKg || Number(form.capacityKg) <= 0) errs.capacityKg = "Informe a capacidade em kg";
    if (!form.maxTemperature || Number(form.maxTemperature) < 100) errs.maxTemperature = "Informe o limite térmico (mín. 100°C)";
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
      maxTemperature: Number(form.maxTemperature) || 500,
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
    showToast(
      ok
        ? `Forno ${newFurnace.name} (${newFurnace.code}) cadastrado e salvo com sucesso!`
        : `Forno ${newFurnace.name} salvo.`,
      "success",
      {
        title: "Forno Cadastrado",
        notifyCenter: true,
        category: "cadastro",
        href: "/fornos",
      }
    );
    router.push("/fornos");
  };

  const inputClass =
    "w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors";
  const labelClass =
    "text-xs font-semibold text-texto-secundario mb-1.5 block";

  return (
    <motion.div
      className="flex flex-col gap-6 pb-12 max-w-2xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-3">
        <Link
          href="/fornos"
          className="flex items-center gap-1.5 text-xs text-texto-secundario hover:text-texto transition-colors font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para Fornos
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brasa/10 border border-brasa/20 shrink-0">
          <Flame className="w-6 h-6 text-brasa" />
        </div>
        <PageHeader
          title="Novo Forno Industrial"
          description="Cadastre um novo ativo térmico na bateria seguindo as especificações da planta."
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
                onChange={(e) => setField("name", e.target.value)}
                placeholder="Ex: Forno 09"
                className={cn(inputClass, errors.name && "border-red-500/50")}
              />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-texto-secundario">Código do Ativo</label>
                <span className="text-[10px] text-brasa font-bold bg-brasa/10 px-1.5 py-0.2 rounded">
                  Gerado Automaticamente
                </span>
              </div>
              <input
                type="text"
                value={nextCode}
                readOnly
                className={cn(inputClass, "opacity-70 cursor-not-allowed font-mono font-bold")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <ModernSelect
                label="Unidade Industrial *"
                value={form.unitId}
                onChange={(val) => setField("unitId", val)}
                options={UNIT_OPTIONS.map((u) => ({ value: u.id, label: u.name }))}
              />
            </div>
            <div>
              <label className={labelClass}>Capacidade em Carga (kg) *</label>
              <input
                type="number"
                min="1000"
                step="500"
                value={form.capacityKg}
                onChange={(e) => setField("capacityKg", e.target.value)}
                placeholder="Ex: 45000"
                className={cn(inputClass, errors.capacityKg && "border-red-500/50")}
              />
              {errors.capacityKg && <p className="text-xs text-red-400 mt-1">{errors.capacityKg}</p>}
              <p className="text-[10px] text-texto-secundario mt-1 flex items-center gap-1">
                <Settings className="w-3 h-3 text-brasa" />
                Padrão das configurações: {furnaceConfig.defaultCapacityKg.toLocaleString("pt-BR")} kg
              </p>
            </div>
          </div>
        </div>

        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Especificações Construtivas
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ModernSelect
              label="Modelo Construtivo"
              value={form.model}
              onChange={(val) => setField("model", val)}
              options={FURNACE_MODELS.map((m) => ({ value: m, label: m }))}
            />
            <ModernSelect
              label="Tipo de Isolamento / Estrutura"
              value={form.type}
              onChange={(val) => setField("type", val)}
              options={FURNACE_TYPES.map((t) => ({ value: t, label: t }))}
            />
          </div>

          <div>
            <label className={labelClass}>Limite Máximo de Temperatura (°C) *</label>
            <input
              type="number"
              min="100"
              max="1200"
              step="10"
              value={form.maxTemperature}
              onChange={(e) => setField("maxTemperature", e.target.value)}
              placeholder="Ex: 500"
              className={cn(inputClass, errors.maxTemperature && "border-red-500/50")}
            />
            {errors.maxTemperature && <p className="text-xs text-red-400 mt-1">{errors.maxTemperature}</p>}
            <p className="text-[10px] text-texto-secundario mt-1">
              Usado para monitorar risco de superaquecimento conforme a duração da carbonização.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/fornos"
            className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-xl bg-superficie border border-madeira/50 text-xs font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-all"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold shadow-md hover:bg-brasa/90 disabled:opacity-50 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? "Salvando..." : "Cadastrar Forno"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
