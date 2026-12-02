"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { useSystemSettings } from "@/lib/system-settings";
import { PageHeader } from "@/components/shared/page-header";
import type { Lot } from "@/types/lot";
import {
  ArrowLeft,
  Save,
  Boxes,
  TreePine,
  Truck,
  Calculator,
  FileCheck2,
  Scale,
  Sparkles,
  Droplets,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ModernSelect } from "@/components/shared/modern-select";
import { showToast } from "@/lib/toast";

export default function NovoLotePage() {
  const router = useRouter();
  const { addLot } = useData();
  const { user } = useAuth();
  const { activeWoodTypes, activeSupplierNames } = useSystemSettings();

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Modo de medição volumétrica
  const [measurementMode, setMeasurementMode] = useState<"m3" | "stereo">("m3");
  const [stereoVolume, setStereoVolume] = useState("");
  const [stackingFactor, setStackingFactor] = useState("0.68");
  const [autoCode] = useState(() => `LOT-2026-${String(Math.floor(Math.random() * 900) + 100)}`);

  const [form, setForm] = useState({
    woodType: "",
    woodOrigin: "",
    supplier: "",
    entryDate: new Date().toISOString().split("T")[0],
    volumeM3: "",
    initialWeightKg: "",
    moisture: "22",
    operatorName: user?.name || "",
    notes: "",
    // Florestal & Rastreabilidade (Plano 08)
    dofNumber: "",
    invoiceNumber: "",
    forestStand: "",
    cuttingDate: "",
  });

  // Atualiza o tipo de madeira padrão quando os tipos ativos forem carregados
  useEffect(() => {
    if (activeWoodTypes.length > 0 && !form.woodType) {
      setForm((prev) => ({ ...prev, woodType: activeWoodTypes[0] }));
    }
  }, [activeWoodTypes, form.woodType]);

  // Recalcula volume m3 quando o modo estéreo estiver ativo
  useEffect(() => {
    if (measurementMode === "stereo") {
      const st = Number(stereoVolume);
      const factor = Number(stackingFactor) || 0.68;
      if (st > 0) {
        setForm((prev) => ({ ...prev, volumeM3: (st * factor).toFixed(2) }));
      }
    }
  }, [measurementMode, stereoVolume, stackingFactor]);

  const set = (field: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // Cálculos Florestais em Tempo Real
  const weight = Number(form.initialWeightKg) || 0;
  const moisture = Number(form.moisture) || 0;
  const volume = Number(form.volumeM3) || 0;

  const dryWeightKg = weight > 0 ? Math.round(weight * (1 - moisture / 100)) : 0;
  const apparentDensity = volume > 0 && weight > 0 ? Math.round(weight / volume) : 0;
  const estimatedYield =
    moisture <= 20
      ? "34.5% (Alto Rendimento)"
      : moisture <= 30
      ? "31.5% (Rendimento Padrão)"
      : "27.0% (Baixo Rendimento — Madeira Verde)";

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.woodType.trim()) errs.woodType = "Selecione o tipo de madeira";
    if (!form.woodOrigin.trim()) errs.woodOrigin = "Informe a origem da madeira";
    if (!form.supplier.trim()) errs.supplier = "Informe o fornecedor";
    if (!form.entryDate.trim()) errs.entryDate = "Informe a data de entrada";
    if (!form.volumeM3 || Number(form.volumeM3) <= 0) errs.volumeM3 = "Informe o volume (m³)";
    if (!form.initialWeightKg || Number(form.initialWeightKg) <= 0)
      errs.initialWeightKg = "Informe o peso inicial (kg)";
    if (!form.moisture || Number(form.moisture) < 0 || Number(form.moisture) > 100)
      errs.moisture = "Umidade inválida (0-100%)";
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

    const now = new Date().toISOString();
    const id = `lot_${Date.now()}`;
    const code = autoCode;

    const newLot: Lot = {
      id,
      code,
      furnaceId: null,
      furnaceName: null,
      woodType: form.woodType || activeWoodTypes[0] || "Eucalipto Grandis",
      woodOrigin: form.woodOrigin.trim(),
      supplier: form.supplier.trim(),
      entryDate: form.entryDate,
      volumeM3: Number(form.volumeM3),
      initialWeightKg: Number(form.initialWeightKg),
      moisture: Number(form.moisture),
      finalWeightKg: null,
      yieldPercentage: null,
      status: "available",
      progressPercentage: 0,
      startedAt: null,
      estimatedEndAt: null,
      completedAt: null,
      operatorName: form.operatorName.trim() || user?.name || "Operador de Pátio",
      notes: form.notes.trim(),
      createdAt: now,

      // Florestal & Rastreabilidade (Plano 08)
      dofNumber: form.dofNumber.trim() || undefined,
      invoiceNumber: form.invoiceNumber.trim() || undefined,
      forestStand: form.forestStand.trim() || undefined,
      cuttingDate: form.cuttingDate || undefined,
      stereosVolume: measurementMode === "stereo" ? Number(stereoVolume) : undefined,
      stackingFactor: measurementMode === "stereo" ? Number(stackingFactor) : 0.68,
      dryWeightKg,
      remainingWeightKg: Number(form.initialWeightKg),
    };

    const ok = await addLot(newLot);
    showToast(
      ok
        ? `Lote ${newLot.code} (${newLot.woodType}) cadastrado e salvo com sucesso!`
        : `Lote ${newLot.code} salvo.`,
      "success",
      {
        title: "Lote Cadastrado",
        notifyCenter: true,
        category: "lote",
        href: "/lotes",
      }
    );
    router.push("/lotes");
  };

  const inputClass =
    "w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-3 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors";
  const labelClass =
    "text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block";

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12 max-w-3xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-3">
        <Link
          href="/lotes"
          className="flex items-center gap-1.5 text-sm text-texto-secundario hover:text-texto transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Lotes
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ambar/10 border border-ambar/20">
          <Boxes className="w-6 h-6 text-ambar" />
        </div>
        <PageHeader
          title="Novo Lote de Madeira (Pátio Florestal)"
          description="Recebimento, cubicagem estéreo/m³ e conformidade legal de transporte florestal."
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* ── INFORMAÇÕES PRINCIPAIS ── */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5 shadow-sm">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3 flex items-center gap-2">
            <TreePine className="w-4 h-4 text-verde-ambiental" />
            Informações da Matéria-Prima
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelClass}>Código do Lote</label>
                <span className="text-[10px] text-brasa font-bold bg-brasa/10 px-1.5 py-0.2 rounded">
                  Gerado pelo Sistema
                </span>
              </div>
              <input
                type="text"
                value={autoCode}
                readOnly
                className={cn(inputClass, "opacity-75 font-mono font-bold cursor-not-allowed")}
              />
            </div>

            <div>
              <ModernSelect
                label="Tipo / Espécie de Madeira *"
                value={form.woodType}
                onChange={(val) => {
                  setForm((prev) => ({ ...prev, woodType: val }));
                  setErrors((prev) => ({ ...prev, woodType: "" }));
                }}
                options={activeWoodTypes.map((w) => ({
                  value: w,
                  label: w,
                  badge: "Eucalipto",
                }))}
                error={errors.woodType}
              />
            </div>

            <div>
              <label className={labelClass}>Data de Entrada *</label>
              <input
                type="date"
                value={form.entryDate}
                onChange={set("entryDate")}
                className={cn(inputClass, errors.entryDate && "border-red-500/50")}
              />
              {errors.entryDate && <p className="text-xs text-red-400 mt-1">{errors.entryDate}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Fornecedor / Produtor Rural *</label>
              <input
                type="text"
                list="suppliers-datalist"
                value={form.supplier}
                onChange={set("supplier")}
                placeholder="Selecione ou digite o fornecedor"
                className={cn(inputClass, errors.supplier && "border-red-500/50")}
              />
              <datalist id="suppliers-datalist">
                {activeSupplierNames.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              {errors.supplier && <p className="text-xs text-red-400 mt-1">{errors.supplier}</p>}
              <p className="text-[10px] text-texto-secundario mt-1 flex items-center gap-1">
                <Truck className="w-3 h-3 text-ambar" />
                Sugestões da lista oficial de fornecedores ativos.
              </p>
            </div>

            <div>
              <label className={labelClass}>Origem / Fazenda Florestal *</label>
              <input
                type="text"
                value={form.woodOrigin}
                onChange={set("woodOrigin")}
                placeholder="Ex: Fazenda Santa Maria — Curvelo/MG"
                className={cn(inputClass, errors.woodOrigin && "border-red-500/50")}
              />
              {errors.woodOrigin && <p className="text-xs text-red-400 mt-1">{errors.woodOrigin}</p>}
            </div>
          </div>
        </div>

        {/* ── CUBICAGEM E PESAGEM COM CALCULADORA FLORESTAL ── */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-madeira/30 pb-3">
            <h2 className="text-sm font-bold text-texto flex items-center gap-2">
              <Calculator className="w-4 h-4 text-brasa" />
              Cubicagem Florestal & Pesagem Rodoviária
            </h2>

            {/* Alternador de Modo de Medição */}
            <div className="flex items-center gap-1 bg-superficie-elevada p-1 rounded-xl border border-madeira/40 text-xs">
              <button
                type="button"
                onClick={() => setMeasurementMode("m3")}
                className={cn(
                  "px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer",
                  measurementMode === "m3"
                    ? "bg-brasa text-carvao-profundo shadow-xs"
                    : "text-texto-secundario hover:text-texto"
                )}
              >
                Volume Sólido (m³)
              </button>
              <button
                type="button"
                onClick={() => setMeasurementMode("stereo")}
                className={cn(
                  "px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer",
                  measurementMode === "stereo"
                    ? "bg-brasa text-carvao-profundo shadow-xs"
                    : "text-texto-secundario hover:text-texto"
                )}
              >
                Volume Estéreo (st)
              </button>
            </div>
          </div>

          {measurementMode === "stereo" ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-superficie-elevada/40 p-4 rounded-xl border border-madeira/30">
              <div>
                <label className={labelClass}>Volume Estéreo (st) *</label>
                <input
                  type="number"
                  min="1"
                  step="0.1"
                  value={stereoVolume}
                  onChange={(e) => setStereoVolume(e.target.value)}
                  placeholder="Ex: 85 st"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Fator de Empilhamento</label>
                <input
                  type="number"
                  min="0.5"
                  max="0.9"
                  step="0.01"
                  value={stackingFactor}
                  onChange={(e) => setStackingFactor(e.target.value)}
                  className={inputClass}
                />
                <span className="text-[10px] text-texto-secundario mt-1 block">
                  Padrão eucalipto empilhado: 0.68
                </span>
              </div>

              <div>
                <label className={labelClass}>Volume Sólido Calculado (m³)</label>
                <div className="bg-superficie border border-madeira/50 rounded-xl px-4 py-3 text-sm font-bold text-brasa">
                  {form.volumeM3 || "0.00"} m³
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className={labelClass}>Volume Sólido de Madeira (m³) *</label>
              <input
                type="number"
                min="1"
                step="0.1"
                value={form.volumeM3}
                onChange={set("volumeM3")}
                placeholder="Ex: 50"
                className={cn(inputClass, errors.volumeM3 && "border-red-500/50")}
              />
              {errors.volumeM3 && <p className="text-xs text-red-400 mt-1">{errors.volumeM3}</p>}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Peso Inicial na Balança (kg) *</label>
              <input
                type="number"
                min="100"
                step="10"
                value={form.initialWeightKg}
                onChange={set("initialWeightKg")}
                placeholder="Ex: 45000"
                className={cn(inputClass, errors.initialWeightKg && "border-red-500/50")}
              />
              {errors.initialWeightKg && (
                <p className="text-xs text-red-400 mt-1">{errors.initialWeightKg}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Teor de Umidade Médio (%) *</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={form.moisture}
                onChange={set("moisture")}
                placeholder="Ex: 22"
                className={cn(inputClass, errors.moisture && "border-red-500/50")}
              />
              {errors.moisture && <p className="text-xs text-red-400 mt-1">{errors.moisture}</p>}
            </div>
          </div>

          {/* Card de Indicadores Florestais Automáticos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-superficie-elevada/60 border border-madeira/40 p-4 rounded-xl">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-ambar" />
                Matéria-Seca Equivalente
              </span>
              <span className="text-base font-bold text-texto">
                {dryWeightKg.toLocaleString("pt-BR")} kg
              </span>
              <span className="text-[10px] text-texto-secundario">Descontando umidade livre</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-sky-400" />
                Densidade Básica Aparente
              </span>
              <span className="text-base font-bold text-texto">
                {apparentDensity > 0 ? `${apparentDensity} kg/m³` : "—"}
              </span>
              <span className="text-[10px] text-texto-secundario">Relação peso / volume</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-verde-ambiental" />
                Rendimento Teórico
              </span>
              <span className="text-xs font-bold text-verde-ambiental mt-1">{estimatedYield}</span>
              <span className="text-[10px] text-texto-secundario">Base curva de pirólise</span>
            </div>
          </div>
        </div>

        {/* ── CONFORMIDADE FLORESTAL & RASTREABILIDADE (DOF & NF-e) ── */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5 shadow-sm">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-sky-400" />
            Conformidade Florestal & Rastreabilidade Legal
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Número do DOF / Guia Florestal</label>
              <input
                type="text"
                value={form.dofNumber}
                onChange={set("dofNumber")}
                placeholder="Ex: DOF-MG-2026-992144"
                className={inputClass}
              />
              <span className="text-[10px] text-texto-secundario mt-1 block">
                Comprovante exigido para transporte e fiscalização ambiental.
              </span>
            </div>

            <div>
              <label className={labelClass}>Nota Fiscal de Entrada (NF-e)</label>
              <input
                type="text"
                value={form.invoiceNumber}
                onChange={set("invoiceNumber")}
                placeholder="Ex: NF-044219"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Talhão Florestal / Gleba</label>
              <input
                type="text"
                value={form.forestStand}
                onChange={set("forestStand")}
                placeholder="Ex: Talhão 12-B (Eucalipto 7 anos)"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Data de Abate / Corte no Campo</label>
              <input
                type="date"
                value={form.cuttingDate}
                onChange={set("cuttingDate")}
                className={inputClass}
              />
              <span className="text-[10px] text-texto-secundario mt-1 block">
                Utilizada para rastrear o tempo de secagem ao ar livre.
              </span>
            </div>
          </div>
        </div>

        {/* ── RESPONSÁVEL E OBSERVAÇÕES ── */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5 shadow-sm">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Responsável Operacional e Notas
          </h2>

          <div>
            <label className={labelClass}>Operador Responsável pela Pesagem</label>
            <input
              type="text"
              value={form.operatorName}
              onChange={set("operatorName")}
              placeholder="Nome do operador de pátio"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Observações Adicionais</label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              placeholder="Características do lote, avarias na carga, teor de casca..."
              rows={3}
              className={cn(inputClass, "resize-none")}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/lotes"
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
            {saving ? "Salvando..." : "Cadastrar Lote Florestal"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
