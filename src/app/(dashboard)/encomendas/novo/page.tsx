"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { CHARCOAL_TYPES } from "@/types/order";
import type { Order } from "@/types/order";
import { ArrowLeft, Save, ClipboardList } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";
import { ModernSelect } from "@/components/shared/modern-select";

export default function NovoPedidoPage() {
  const router = useRouter();
  const { addOrder } = useData();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState(() => {
    const todayDate = new Date();
    const futureDate = new Date(todayDate.getTime() + 15 * 24 * 3600 * 1000);
    return {
      clientName: "",
      clientContact: "",
      productType: CHARCOAL_TYPES[0] as (typeof CHARCOAL_TYPES)[number],
      weightKg: "",
      unitPrice: "",
      deliveryDeadline: futureDate.toISOString().split("T")[0],
      notes: "",
    };
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.clientName.trim()) errs.clientName = "Informe o nome do cliente";
    if (!form.weightKg || Number(form.weightKg) <= 0) errs.weightKg = "Informe o volume em kg";
    if (!form.unitPrice || Number(form.unitPrice) <= 0) errs.unitPrice = "Informe o preço por tonelada";
    if (!form.deliveryDeadline) errs.deliveryDeadline = "Informe o prazo de entrega";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      showToast("Preencha todos os campos obrigatórios.", "warning");
      return;
    }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));

    const now = new Date().toISOString();
    const randomId = Math.floor(Math.random() * 900) + 100;
    const code = `PED-2026-${randomId}`;

    const newOrder: Order = {
      id: `order_${Date.now()}`,
      code,
      clientName: form.clientName.trim(),
      clientContact: form.clientContact.trim(),
      productType: form.productType,
      weightKg: Number(form.weightKg),
      requestedAt: now,
      deliveryDeadline: new Date(form.deliveryDeadline).toISOString(),
      status: "pending",
      unitPrice: Number(form.unitPrice),
      notes: form.notes.trim(),
      createdAt: now,
    };

    const ok = await addOrder(newOrder);
    if (ok) {
      showToast(`Pedido ${code} criado e salvo no banco de dados!`, "success");
    } else {
      showToast(`Pedido ${code} salvo.`, "success");
    }
    router.push("/encomendas");
  };

  const inputClass =
    "w-full bg-superficie border border-madeira/50 rounded-xl px-4 py-3 text-sm text-texto placeholder:text-texto-secundario focus:outline-none focus:border-brasa transition-colors";
  const labelClass = "text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-1.5 block";

  const totalValue =
    form.weightKg && form.unitPrice
      ? ((Number(form.weightKg) / 1000) * Number(form.unitPrice)).toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "—";

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12 max-w-2xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center gap-3">
        <Link href="/encomendas" className="flex items-center gap-1.5 text-sm text-texto-secundario hover:text-texto transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Encomendas
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brasa/10 border border-brasa/20">
          <ClipboardList className="w-6 h-6 text-brasa" />
        </div>
        <PageHeader
          title="Novo Pedido"
          description="Registre uma encomenda de carvão vegetal"
        />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Client */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">Cliente</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nome do Cliente</label>
              <input
                type="text"
                value={form.clientName}
                onChange={set("clientName")}
                placeholder="Ex: Siderúrgica Minasligas S.A."
                className={cn(inputClass, errors.clientName && "border-red-500/50")}
              />
              {errors.clientName && <p className="text-xs text-red-400 mt-1">{errors.clientName}</p>}
            </div>
            <div>
              <label className={labelClass}>Contato</label>
              <input
                type="text"
                value={form.clientContact}
                onChange={set("clientContact")}
                placeholder="(31) 3322-1100"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Product */}
        <div className="bg-superficie rounded-2xl border border-madeira/50 p-6 flex flex-col gap-5">
          <h2 className="text-sm font-bold text-texto border-b border-madeira/30 pb-3">Produto e Volume</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <ModernSelect
                label="Tipo de Produto"
                value={form.productType}
                onChange={(val) => setForm((prev) => ({ ...prev, productType: val }))}
                options={CHARCOAL_TYPES.map((c) => ({
                  value: c,
                  label: c,
                  badge: c.includes("Granel") ? "Silo" : "Ensacado",
                }))}
              />
            </div>
            <div>
              <label className={labelClass}>Volume (kg)</label>
              <input
                type="number"
                min="100"
                value={form.weightKg}
                onChange={set("weightKg")}
                placeholder="Ex: 45000"
                className={cn(inputClass, errors.weightKg && "border-red-500/50")}
              />
              {errors.weightKg && <p className="text-xs text-red-400 mt-1">{errors.weightKg}</p>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Preço por Tonelada (R$)</label>
              <input
                type="number"
                min="1"
                value={form.unitPrice}
                onChange={set("unitPrice")}
                placeholder="Ex: 850"
                className={cn(inputClass, errors.unitPrice && "border-red-500/50")}
              />
              {errors.unitPrice && <p className="text-xs text-red-400 mt-1">{errors.unitPrice}</p>}
            </div>
            <div>
              <label className={labelClass}>Prazo de Entrega</label>
              <input
                type="date"
                value={form.deliveryDeadline}
                onChange={set("deliveryDeadline")}
                className={cn(inputClass, errors.deliveryDeadline && "border-red-500/50")}
              />
              {errors.deliveryDeadline && <p className="text-xs text-red-400 mt-1">{errors.deliveryDeadline}</p>}
            </div>
          </div>
          <div>
            <label className={labelClass}>Observações</label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              placeholder="Especificações técnicas, condições de entrega..."
              rows={3}
              className={cn(inputClass, "resize-none")}
            />
          </div>
        </div>

        {/* Summary */}
        {form.weightKg && form.unitPrice && (
          <div className="flex items-center justify-between p-4 bg-ambar/5 border border-ambar/20 rounded-xl">
            <div>
              <p className="text-xs text-texto-secundario font-semibold uppercase tracking-wider">Valor Total do Pedido</p>
              <p className="text-2xl font-black text-ambar">R$ {totalValue}</p>
            </div>
            <p className="text-xs text-texto-secundario">
              {form.weightKg ? `${(Number(form.weightKg) / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 1 })} toneladas` : ""}
            </p>
          </div>
        )}

        <div className="flex gap-3">
          <Link
            href="/encomendas"
            className="flex-1 flex items-center justify-center px-4 py-3 rounded-xl bg-superficie border border-madeira/50 text-sm font-semibold text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-all"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brasa text-white text-sm font-semibold hover:bg-brasa/90 disabled:opacity-50 transition-all shadow-lg shadow-brasa/20 cursor-pointer"
          >
            {saving ? <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Salvando..." : "Registrar Pedido"}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
