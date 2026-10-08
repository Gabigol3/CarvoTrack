"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { useAuth } from "@/contexts/auth-context";
import { useSystemSettings } from "@/lib/system-settings";
import { PageHeader } from "@/components/shared/page-header";
import type { Lot } from "@/types/lot";
import { ArrowLeft, Save, Boxes, TreePine, Truck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";

export default function NovoLotePage() {
  const router = useRouter();
  const { addLot } = useData();
  const { user } = useAuth();
  const { activeWoodTypes, activeSupplierNames } = useSystemSettings();

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    woodType: "",
    woodOrigin: "",
    supplier: "",
    entryDate: new Date().toISOString().split("T")[0],
    volumeM3: "",
    initialWeightKg: "",
    moisture: "",
    operatorName: user?.name || "",
    notes: "",
  });

  // Atualiza o tipo de madeira padrão quando os tipos ativos forem carregados
  useEffect(() => {
    if (activeWoodTypes.length > 0 && !form.woodType) {
      setForm((prev) => ({ ...prev, woodType: activeWoodTypes[0] }));
    }
  }, [activeWoodTypes, form.woodType]);

  const set = (field: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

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
    const count = String(Math.floor(Math.random() * 900) + 100);
    const code = `LOT-2026-${count}`;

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
    };

    const ok = await addLot(newLot);
    if (ok) {
      showToast(`Lote ${newLot.code} (${newLot.woodType}) cadastrado e salvo no banco de dados!`, "success");
    } else {
      showToast(`Lote ${newLot.code} salvo.`, "success");
    }
    router.push("/lotes");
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
          title="Novo Lote de Madeira (Pátio)"
          description="Recebimento e registro de carga de madeira para futuros ciclos de carbonização."
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Informações Principais
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                Tipo / Espécie de Madeira *
              </label>
              <div className="relative">
                <select
                  value={form.woodType}
                  onChange={set("woodType")}
                  className={cn(inputClass, errors.woodType && "border-red-500/50", "cursor-pointer")}
                >
                  {activeWoodTypes.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
              {errors.woodType && <p className="text-xs text-red-400 mt-1">{errors.woodType}</p>}
              <p className="text-[10px] text-texto-secundario mt-1 flex items-center gap-1">
                <TreePine className="w-3 h-3 text-verde-ambiental" />
                Espécies sincronizadas com os parâmetros da gerência.
              </p>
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
              <label className={labelClass}>Fornecedor *</label>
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
              <label className={labelClass}>Origem / Fazenda *</label>
              <input
                type="text"
                value={form.woodOrigin}
                onChange={set("woodOrigin")}
                placeholder="Ex: Fazenda São João — Gleba 4"
                className={cn(inputClass, errors.woodOrigin && "border-red-500/50")}
              />
              {errors.woodOrigin && <p className="text-xs text-red-400 mt-1">{errors.woodOrigin}</p>}
            </div>
          </div>
        </div>

        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Medidas e Qualidade
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Volume (m³) *</label>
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

            <div>
              <label className={labelClass}>Peso Inicial (kg) *</label>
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
              <label className={labelClass}>Umidade (%) *</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={form.moisture}
                onChange={set("moisture")}
                placeholder="Ex: 18.5"
                className={cn(inputClass, errors.moisture && "border-red-500/50")}
              />
              {errors.moisture && <p className="text-xs text-red-400 mt-1">{errors.moisture}</p>}
            </div>
          </div>
        </div>

        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">
            Responsável e Observações
          </h2>

          <div>
            <label className={labelClass}>Operador Responsável</label>
            <input
              type="text"
              value={form.operatorName}
              onChange={set("operatorName")}
              placeholder="Nome do operador de pátio"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Observações</label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              placeholder="Características do lote, avarias, observações..."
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
            {saving ? "Salvando..." : "Cadastrar Lote"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
