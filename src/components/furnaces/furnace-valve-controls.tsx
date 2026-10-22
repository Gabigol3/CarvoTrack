"use client";

import { useState } from "react";
import { ShieldAlert, Wind, Flame, CheckCircle, AlertTriangle, Lock, RefreshCw } from "lucide-react";
import { emergencySmotherFurnaceAction } from "@/actions/furnaces";
import { showToast } from "@/lib/toast";

interface FurnaceValveControlsProps {
  furnaceId: string;
  furnaceName: string;
  currentTemp: number;
  onSmotherTriggered: () => void;
}

export function FurnaceValveControls({
  furnaceId,
  furnaceName,
  currentTemp,
  onSmotherTriggered,
}: FurnaceValveControlsProps) {
  const [lowerDamper, setLowerDamper] = useState(60);
  const [upperDamper, setUpperDamper] = useState(40);
  const [chimneyDamp, setChimneyDamp] = useState(80);
  const [isSmothering, setIsSmothering] = useState(false);
  const [isConfirmingSmother, setIsConfirmingSmother] = useState(false);
  const [smotherReason, setSmotherReason] = useState("Contenção preventiva de temperatura ou fim de queima");

  const isThermalRunaway = currentTemp >= 550;

  const handleApplyDampers = () => {
    showToast(
      `Dampers ajustados: Inferior ${lowerDamper}%, Superior ${upperDamper}%, Chaminé ${chimneyDamp}%.`,
      "info"
    );
  };

  const handleExecuteSmother = async () => {
    try {
      setIsSmothering(true);
      const res = await emergencySmotherFurnaceAction(furnaceId, smotherReason);
      if (res.success) {
        setLowerDamper(0);
        setUpperDamper(0);
        setChimneyDamp(0);
        setIsConfirmingSmother(false);
        showToast(
          `Protocolo de Abafamento executado com sucesso no forno ${furnaceName}! Dampers 100% selados.`,
          "warning"
        );
        onSmotherTriggered();
      } else {
        showToast(res.error || "Erro ao executar abafamento.", "error");
      }
    } catch {
      showToast("Falha na comunicação com o servidor.", "error");
    } finally {
      setIsSmothering(false);
    }
  };

  return (
    <div className="bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario">
              Controle de Fluxo de Ar & Dampers (Pirólise)
            </h3>
          </div>
          {isThermalRunaway && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-red-400 bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-full animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" /> Fuga Térmica Detectada
            </span>
          )}
        </div>
        <p className="text-xs text-texto-secundario mb-4">
          Regule a admissão de oxigênio primário e a exaustão de gases para controlar a velocidade da frente de carbonização.
        </p>

        {/* Sliders de Válvulas */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1 text-texto">
              <span>Damper de Admissão Inferior (Tatu)</span>
              <span className="text-brasa font-bold">{lowerDamper}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={lowerDamper}
              onChange={(e) => setLowerDamper(Number(e.target.value))}
              className="w-full accent-brasa cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1 text-texto">
              <span>Damper de Admissão Superior (Cúpula)</span>
              <span className="text-ambar font-bold">{upperDamper}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={upperDamper}
              onChange={(e) => setUpperDamper(Number(e.target.value))}
              className="w-full accent-ambar cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1 text-texto">
              <span>Exaustão da Chaminé de Fumaça</span>
              <span className="text-sky-400 font-bold">{chimneyDamp}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={chimneyDamp}
              onChange={(e) => setChimneyDamp(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between pt-3 border-t border-madeira/30">
          <button
            type="button"
            onClick={handleApplyDampers}
            className="px-3 py-1.5 rounded-xl bg-superficie-elevada border border-madeira/50 hover:bg-madeira/20 text-xs font-semibold text-texto transition-all cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle className="w-3.5 h-3.5 text-verde-ambiental" />
            Aplicar Abertura de Válvulas
          </button>
        </div>
      </div>

      {/* Protocolo de Abafamento de Emergência */}
      <div className="mt-5 pt-4 border-t border-red-500/20 bg-red-500/5 -mx-5 -mb-5 p-5 rounded-b-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-texto">Protocolo de Abafamento de Emergência</p>
              <p className="text-[11px] text-texto-secundario">
                Zera admissão de oxigênio, selando completamente a câmara do forno.
              </p>
            </div>
          </div>

          {!isConfirmingSmother ? (
            <button
              type="button"
              onClick={() => setIsConfirmingSmother(true)}
              className="px-3 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-xs shadow-md shadow-red-600/20 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              Abafar Forno
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmingSmother(false)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-texto-secundario hover:text-texto bg-superficie cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSmothering}
                onClick={handleExecuteSmother}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-black text-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                {isSmothering ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                Confirmar Selagem Imediata
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
