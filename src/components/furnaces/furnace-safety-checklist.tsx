"use client";

import { useState } from "react";
import { ShieldCheck, CheckSquare, Square, AlertCircle, Save } from "lucide-react";
import { showToast } from "@/lib/toast";

interface FurnaceSafetyChecklistProps {
  furnaceId: string;
  furnaceName: string;
}

export function FurnaceSafetyChecklist({ furnaceId, furnaceName }: FurnaceSafetyChecklistProps) {
  const [items, setItems] = useState([
    {
      id: "nr13_seal",
      label: "Estanqueidade das Portas & Tatus",
      desc: "Vedação completa de frestas e cúpula com barro/argila fresca para evitar entrada de ar falso.",
      checked: true,
    },
    {
      id: "nr12_thermocouple",
      label: "Fixação e Calibração dos Sensores de Temperatura",
      desc: "Termopar inserido na profundidade correta (meio da carga) e fiação sem danos térmicos.",
      checked: true,
    },
    {
      id: "nr13_chimney",
      label: "Desobstrução de Chaminés & Dampers",
      desc: "Tubo de exaustão limpo de alcatrão condensado e válvulas com movimento livre.",
      checked: true,
    },
    {
      id: "nr10_extinguisher",
      label: "Equipamentos de Combate a Incêndio Disponíveis",
      desc: "Extintor de água pressurizada e linha de mangueira com pressão ativa no raio de 15 metros.",
      checked: false,
    },
    {
      id: "nr12_ppe",
      label: "EPIs Obrigatórios dos Operadores em Uso",
      desc: "Luvas de raspa térmicas, máscara com filtro para vapores orgânicos e óculos de proteção.",
      checked: true,
    },
  ]);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const allChecked = items.every((i) => i.checked);

  const handleSaveInspection = () => {
    if (!allChecked) {
      showToast(
        "Atenção: Existem itens pendentes na inspeção de segurança operacional.",
        "warning"
      );
    } else {
      showToast(
        `Inspeção de conformidade de segurança registrada para o forno ${furnaceName}!`,
        "success"
      );
    }
  };

  return (
    <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-verde-ambiental" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
              Checklist de Segurança e Conformidade (NR-12 & NR-13)
            </h3>
          </div>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
              allChecked
                ? "bg-verde-ambiental/15 text-verde-ambiental border-verde-ambiental/30"
                : "bg-ambar/15 text-ambar border-ambar/30"
            }`}
          >
            {items.filter((i) => i.checked).length}/{items.length} Verificados
          </span>
        </div>

        <p className="text-xs text-texto-secundario mb-4">
          Inspeção obrigatória antes da queima e durante as transições de fase de pirólise para resfriamento.
        </p>

        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className="flex items-start gap-3 p-2.5 rounded-xl bg-superficie-elevada/50 hover:bg-superficie-elevada border border-madeira/30 cursor-pointer transition-colors"
            >
              <button
                type="button"
                className="mt-0.5 text-texto-secundario hover:text-texto transition-colors shrink-0"
              >
                {item.checked ? (
                  <CheckSquare className="w-4 h-4 text-verde-ambiental" />
                ) : (
                  <Square className="w-4 h-4 text-madeira" />
                )}
              </button>
              <div>
                <p
                  className={`text-xs font-semibold transition-colors ${
                    item.checked ? "text-texto" : "text-texto-secundario line-through opacity-70"
                  }`}
                >
                  {item.label}
                </p>
                <p className="text-[11px] text-texto-secundario mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-madeira/30 flex items-center justify-between">
        <span className="text-[11px] text-texto-secundario flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 text-ambar" />
          Registra no histórico operacional
        </span>
        <button
          type="button"
          onClick={handleSaveInspection}
          className="px-3.5 py-1.5 rounded-xl bg-superficie-elevada border border-madeira/50 hover:bg-madeira/20 text-xs font-bold text-texto transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5 text-ambar" />
          Registrar Inspeção
        </button>
      </div>
    </div>
  );
}
