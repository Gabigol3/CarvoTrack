"use client";

import { useState } from "react";
import { Wrench, X, CheckCircle2, RefreshCw } from "lucide-react";
import { recordFurnaceMaintenanceAction } from "@/actions/furnaces";
import { showToast } from "@/lib/toast";

interface FurnaceMaintenanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  furnaceId: string;
  furnaceName: string;
  onSuccess: () => void;
}

const MAINTENANCE_TYPES = [
  "Vedação de Portas & Tatus com Barro/Argila",
  "Substituição de Tijolos Refratários & Barrotes",
  "Teste de Estanqueidade & Sucção de Ar",
  "Troca / Calibração de Termopar de Pirólise",
  "Limpeza e Desobstrução de Chaminés de Fumaça",
  "Reforço Estrutural de Cúpula",
];

export function FurnaceMaintenanceModal({
  isOpen,
  onClose,
  furnaceId,
  furnaceName,
  onSuccess,
}: FurnaceMaintenanceModalProps) {
  const [type, setType] = useState(MAINTENANCE_TYPES[0]);
  const [description, setDescription] = useState("");
  const [technician, setTechnician] = useState("Equipe Técnica de Alvenaria");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      showToast("Informe a descrição do serviço realizado.", "error");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await recordFurnaceMaintenanceAction(furnaceId, {
        tipo: type,
        descricao: description,
        tecnico: technician,
      });

      if (res.success) {
        showToast(`Manutenção registrada com sucesso para o forno ${furnaceName}!`, "success");
        setDescription("");
        onSuccess();
        onClose();
      } else {
        showToast(res.error || "Erro ao registrar manutenção.", "error");
      }
    } catch {
      showToast("Falha ao comunicar com o servidor.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-superficie border border-madeira/80 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-madeira/30 pb-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-ambar" />
            <h3 className="text-base font-bold text-texto">Apontamento de Manutenção</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie-elevada cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-texto-secundario">
          Forno: <strong className="text-texto">{furnaceName}</strong>. Registre manutenções preventivas, substituição de refratários ou calafetação de argila.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-texto-secundario mb-1">
              Tipo de Manutenção / Serviço *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none"
            >
              {MAINTENANCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-texto-secundario mb-1">
              Descrição do Serviço Executado *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Selagem de 4 frestas na cúpula norte com argila expandida e verificação de tiragem."
              className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-texto-secundario mb-1">
              Responsável Técnico / Equipe *
            </label>
            <input
              type="text"
              value={technician}
              onChange={(e) => setTechnician(e.target.value)}
              className="w-full bg-superficie-elevada border border-madeira/50 rounded-xl px-3 py-2 text-xs text-texto focus:border-brasa focus:outline-none"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-madeira/30">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-texto-secundario hover:text-texto bg-superficie-elevada cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-ambar text-carvao-profundo hover:bg-ambar/90 transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              Gravar Apontamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
