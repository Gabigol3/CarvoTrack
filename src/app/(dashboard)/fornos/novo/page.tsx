"use client";
import { showToast } from "@/lib/toast";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import type { Furnace } from "@/types/furnace";
import { ArrowLeft, Save, Flame, MapPin } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const UNIT_OPTIONS = [
  { id: "unit_001", name: "Unidade Matriz" },
  { id: "unit_002", name: "Filial Norte" },
  { id: "unit_003", name: "Filial Sul" },
];

const SECTOR_OPTIONS = [
  "Setor A â€” Bateria Norte",
  "Setor A â€” Bateria Sul",
  "Setor B â€” Bateria Leste",
  "Setor B â€” Bateria Oeste",
  "Setor C â€” ExpansÃ£o",
  "Setor D â€” Reserva",
];

const FURNACE_MODELS = ["Tradicional SuperfÃ­cie", "Rabo de Quente", "CilÃ­ndrico MetÃ¡lico", "Forno Retangular"];
const FURNACE_TYPES = ["Alvenaria", "MetÃ¡lico", "HÃ­brido"];

export default function NovoFornoPage() {
  const router = useRouter();
  const { furnaces, addFurnace } = useData();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Fake map picker state
  const [isPickingLocation, setIsPickingLocation] = useState(false);

  const [form, setForm] = useState({
    name: "",
    unitId: "unit_001",
    location: SECTOR_OPTIONS[0],
    capacityKg: "",
    model: FURNACE_MODELS[0],
    type: FURNACE_TYPES[0],
    lat: "",
    lng: "",
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const nextCode = `F-${String(furnaces.length + 1).padStart(3, "0")}`;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Informe o nome do forno";
    if (!form.capacityKg || Number(form.capacityKg) <= 0) errs.capacityKg = "Informe a capacidade em kg";
    if (!form.lat || isNaN(Number(form.lat))) errs.lat = "ObrigatÃ³rio (Use o seletor)";
    if (!form.lng || isNaN(Number(form.lng))) errs.lng = "ObrigatÃ³rio (Use o seletor)";
    return errs;
  };

  const handlePickLocation = () => {
    setIsPickingLocation(true);
    // Simulate opening a map and picking a location after 1.5s
    setTimeout(() => {
      setForm(prev => ({
        ...prev,
        lat: (-18.75 + (Math.random() * 0.02 - 0.01)).toFixed(6),
        lng: (-44.42 + (Math.random() * 0.02 - 0.01)).toFixed(6),
      }));
      setIsPickingLocation(false);
      setErrors(prev => ({ ...prev, lat: "", lng: "" }));
    }, 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));

    const unitName = UNIT_OPTIONS.find((u) => u.id === form.unitId)?.name ?? "Unidade Matriz";
    const now = new Date().toISOString();
    const id = `forno_${Date.now()}`;

    const newFurnace: Furnace = {
      id,
      name: form.name,
      code: nextCode,
      unitId: form.unitId,
      unitName,
      location: form.location,
      model: form.model,
      type: form.type,
      lat: Number(form.lat),
      lng: Number(form.lng),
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

    addFurnace(newFurnace);
    router.push("/fornos");
  };

  const inputClass = "w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-3 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors";
  const labelClass = "text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block";

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12 max-w-2xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-3">
        <Link href="/fornos" className="flex items-center gap-1.5 text-sm text-texto-secundario hover:text-texto transition-colors">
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
          description="Cadastre um novo forno na unidade industrial"
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">IdentificaÃ§Ã£o e Capacidade</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nome do Forno</label>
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
              <label className={labelClass}>CÃ³digo (auto)</label>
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
              <label className={labelClass}>Unidade Industrial</label>
              <select value={form.unitId} onChange={set("unitId")} className={inputClass}>
                {UNIT_OPTIONS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Capacidade (kg)</label>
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
            </div>
          </div>
        </div>

        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">EspecificaÃ§Ãµes TÃ©cnicas</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Modelo</label>
              <select value={form.model} onChange={set("model")} className={inputClass}>
                {FURNACE_MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Tipo</label>
              <select value={form.type} onChange={set("type")} className={inputClass}>
                {FURNACE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">LocalizaÃ§Ã£o (ObrigatÃ³ria)</h2>
          
          <div>
            <label className={labelClass}>Setor / Bateria</label>
            <select value={form.location} onChange={set("location")} className={inputClass}>
              {SECTOR_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className={labelClass}>Latitude</label>
              <input
                type="text"
                value={form.lat}
                readOnly
                placeholder="-"
                className={cn(inputClass, "opacity-70", errors.lat && "border-red-500/50")}
              />
              {errors.lat && <p className="text-xs text-red-400 mt-1">{errors.lat}</p>}
            </div>
            <div className="flex-1 w-full">
              <label className={labelClass}>Longitude</label>
              <input
                type="text"
                value={form.lng}
                readOnly
                placeholder="-"
                className={cn(inputClass, "opacity-70", errors.lng && "border-red-500/50")}
              />
            </div>
            <button
              type="button"
              onClick={handlePickLocation}
              disabled={isPickingLocation}
              className="flex-shrink-0 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 text-white text-sm font-bold hover:bg-blue-600 transition-all"
            >
              {isPickingLocation ? (
                 <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <MapPin className="w-4 h-4" />
              )}
              {isPickingLocation ? "Buscando..." : "Selecionar no Mapa"}
            </button>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/fornos"
            className="flex-1 flex items-center justify-center px-4 py-3 rounded-xl bg-superficie border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-all"
          >
            Cancelar
          </Link>
          <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")} 
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brasa text-white text-sm font-semibold hover:bg-brasa/90 disabled:opacity-50 transition-all shadow-lg shadow-brasa/20"
          >
            {saving ? (
              <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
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


