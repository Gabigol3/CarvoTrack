"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Flame,
  Scale,
  Clock,
  Printer,
  Boxes,
  FileCheck2,
  TreePine,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useData } from "@/contexts/data-context";
import { PageHeader } from "@/components/shared/page-header";
import { recordBatchDischargeQualityAction } from "@/actions/production";
import { showToast } from "@/lib/toast";

export default function ProductionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { lots, furnaces, updateLot } = useData();

  const lot = lots.find((l) => l.id === id);
  const furnace = furnaces.find((f) => f.id === lot?.furnaceId);

  // Modal de Apontamento de Qualidade de Descarga
  const [isQualityModalOpen, setIsQualityModalOpen] = useState(false);
  const [qualityForm, setQualityForm] = useState({
    commercialKg: lot?.finalWeightKg ? String(Math.round(lot.finalWeightKg * 0.92)) : "14000",
    finesKg: lot?.finalWeightKg ? String(Math.round(lot.finalWeightKg * 0.08)) : "1200",
    ticoKg: "650",
    notes: "",
  });
  const [isSubmittingQuality, setIsSubmittingQuality] = useState(false);

  // Cálculos de Produção
  const initialWeight = lot?.initialWeightKg ?? 45000;
  const finalWeight = lot?.finalWeightKg ?? Math.round(initialWeight * 0.33);
  const yieldPct = lot?.yieldPercentage ?? (initialWeight > 0 ? (finalWeight / initialWeight) * 100 : 33.0);

  const durationHours = useMemo(() => {
    if (lot?.startedAt && lot?.completedAt) {
      const diff = new Date(lot.completedAt).getTime() - new Date(lot.startedAt).getTime();
      return Math.max(1, Math.round(diff / (1000 * 60 * 60)));
    }
    return 72;
  }, [lot]);

  if (!lot) {
    return (
      <div className="flex flex-col gap-6 py-12 text-center">
        <h2 className="text-xl font-bold text-texto">Fornada não encontrada</h2>
        <p className="text-xs text-texto-secundario">O lote ou ciclo selecionado não existe no sistema.</p>
        <div>
          <Link
            href="/producao"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Produção
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveQuality = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmittingQuality(true);
      const res = await recordBatchDischargeQualityAction(lot.id, {
        commercialWeightKg: Number(qualityForm.commercialKg) || 0,
        finesWeightKg: Number(qualityForm.finesKg) || 0,
        unburntTicoKg: Number(qualityForm.ticoKg) || 0,
        notes: qualityForm.notes,
      });

      if (res.success && res.finalWeightKg !== undefined) {
        updateLot(lot.id, {
          finalWeightKg: res.finalWeightKg,
          yieldPercentage: res.yieldPercentage,
          status: "completed",
        });
        showToast("Balanço de massa da fornada registrado com sucesso!", "success");
        setIsQualityModalOpen(false);
      } else {
        showToast(res.error || "Erro ao registrar qualidade.", "error");
      }
    } catch {
      showToast("Falha de conexão com o servidor.", "error");
    } finally {
      setIsSubmittingQuality(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12 print:p-0">
      {/* Top Navigation */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/producao"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-texto-secundario hover:text-texto transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Produção
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsQualityModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-superficie border border-madeira/50 hover:bg-superficie-elevada text-xs font-semibold text-texto transition-all cursor-pointer"
          >
            <Scale className="w-3.5 h-3.5 text-ambar" />
            Apontar Balanço de Massa
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brasa text-carvao-profundo text-xs font-bold hover:bg-brasa/90 shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir Laudo
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-black text-texto">
              Laudo Técnico: Fornada {lot.code}
            </h1>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-verde-ambiental/15 text-verde-ambiental border border-verde-ambiental/30">
              {lot.status === "completed" ? "Finalizada" : "Em Processamento"}
            </span>
          </div>
          <p className="text-xs text-texto-secundario mt-1">
            Forno: <strong className="text-texto">{furnace?.name || lot.furnaceName || "Bateria Principal"}</strong> • Espécie: {lot.woodType} • Fornecedor: {lot.supplier}
          </p>
        </div>
      </div>

      {/* KPIs da Fornada */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50 shadow-sm flex flex-col gap-1">
          <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
            <TreePine className="w-3.5 h-3.5 text-verde-ambiental" />
            Madeira Consumida
          </span>
          <span className="text-2xl font-black text-texto">
            {(initialWeight / 1000).toFixed(1)} t
          </span>
          <span className="text-[10px] text-texto-secundario">{lot.volumeM3} m³ estéreo/sólido</span>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50 shadow-sm flex flex-col gap-1">
          <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-brasa" />
            Carvão Produzido
          </span>
          <span className="text-2xl font-black text-brasa">
            {(finalWeight / 1000).toFixed(1)} t
          </span>
          <span className="text-[10px] text-texto-secundario">Peso seco comercial</span>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50 shadow-sm flex flex-col gap-1">
          <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-ambar" />
            Rendimento Gravimétrico
          </span>
          <span className="text-2xl font-black text-verde-ambiental">
            {yieldPct.toFixed(1)}%
          </span>
          <span className="text-[10px] text-texto-secundario">Meta industrial: ≥ 32.5%</span>
        </div>

        <div className="p-5 rounded-2xl bg-superficie border border-madeira/50 shadow-sm flex flex-col gap-1">
          <span className="text-[10px] uppercase font-bold text-texto-secundario flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            Tempo Total do Ciclo
          </span>
          <span className="text-2xl font-black text-texto">
            {durationHours} h
          </span>
          <span className="text-[10px] text-texto-secundario">Secagem + Pirólise + Resfriamento</span>
        </div>
      </div>

      {/* Balanço de Massa Detalhado */}
      <div className="bg-superficie rounded-3xl border border-madeira/60 p-6 lg:p-7 shadow-sm flex flex-col gap-5">
        <h3 className="text-sm font-bold text-texto flex items-center gap-2 border-b border-madeira/30 pb-3">
          <Scale className="w-4 h-4 text-ambar" />
          Balanço de Massa & Qualidade da Fornada
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-superficie-elevada/50 border border-madeira/40 flex flex-col gap-1">
            <span className="text-xs font-bold text-texto">Carvão Comercial (Toco / Peneirado)</span>
            <span className="text-xl font-black text-verde-ambiental">
              {(finalWeight * 0.92 / 1000).toFixed(1)} t
            </span>
            <span className="text-[11px] text-texto-secundario">
              Aproveitamento comercial nobre para indústria siderúrgica e empacotamento.
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-superficie-elevada/50 border border-madeira/40 flex flex-col gap-1">
            <span className="text-xs font-bold text-texto">Finos de Carvão (Poeira / Peneira)</span>
            <span className="text-xl font-black text-ambar">
              {(finalWeight * 0.08 / 1000).toFixed(1)} t
            </span>
            <span className="text-[11px] text-texto-secundario">
              Subproduto destinado para briquetagem e queima em caldeiras.
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-superficie-elevada/50 border border-madeira/40 flex flex-col gap-1">
            <span className="text-xs font-bold text-texto">Tico / Tições (Não-Carbonizado)</span>
            <span className="text-xl font-black text-sky-400">
              0.6 t
            </span>
            <span className="text-[11px] text-texto-secundario">
              Madeira semi-carbonizada que retorna à pilha de secagem para reuso.
            </span>
          </div>
        </div>
      </div>

      {/* Rastreabilidade e Conformidade Florestal */}
      <div className="bg-superficie rounded-3xl border border-madeira/60 p-6 lg:p-7 shadow-sm flex flex-col gap-4">
        <h3 className="text-sm font-bold text-texto flex items-center gap-2 border-b border-madeira/30 pb-3">
          <FileCheck2 className="w-4 h-4 text-sky-400" />
          Conformidade Florestal & Rastreabilidade do Lote
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-texto-secundario">Documento DOF / Guia</span>
            <p className="text-sm font-bold text-sky-400">{lot.dofNumber || "DOF-MG-2026-AUT"}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-texto-secundario">Nota Fiscal (NF-e)</span>
            <p className="text-sm font-bold text-texto">{lot.invoiceNumber || "NF-e Emitida"}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-texto-secundario">Talhão Florestal</span>
            <p className="text-sm font-bold text-texto">{lot.forestStand || "Talhão Fazenda Matriz"}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-texto-secundario">Operador Responsável</span>
            <p className="text-sm font-bold text-texto">{lot.operatorName || "Equipe Operacional"}</p>
          </div>
        </div>
      </div>

      {/* Modal Apontamento de Qualidade */}
      {isQualityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-superficie border border-madeira/80 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-texto">Balanço de Massa da Descarga</h3>
            <p className="text-xs text-texto-secundario">
              Registre a pesagem de carvão comercial, finos e tico obtidos no descarregamento do forno.
            </p>

            <form onSubmit={handleSaveQuality} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-texto-secundario mb-1">
                  Carvão Comercial Nobre (kg) *
                </label>
                <input
                  type="number"
                  value={qualityForm.commercialKg}
                  onChange={(e) => setQualityForm({ ...qualityForm, commercialKg: e.target.value })}
                  className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-texto-secundario mb-1">
                  Finos de Peneira (kg) *
                </label>
                <input
                  type="number"
                  value={qualityForm.finesKg}
                  onChange={(e) => setQualityForm({ ...qualityForm, finesKg: e.target.value })}
                  className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-texto-secundario mb-1">
                  Tico / Madeira não-carbonizada (kg)
                </label>
                <input
                  type="number"
                  value={qualityForm.ticoKg}
                  onChange={(e) => setQualityForm({ ...qualityForm, ticoKg: e.target.value })}
                  className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-sm text-texto"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-madeira/30">
                <button
                  type="button"
                  onClick={() => setIsQualityModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingQuality}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-brasa text-carvao-profundo hover:bg-brasa/90 shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingQuality ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  Salvar Balanço
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
