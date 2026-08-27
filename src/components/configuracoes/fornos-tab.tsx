"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { Save, Flame, ThermometerSun, Clock } from "lucide-react";

export function FornosTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">ConfiguraÃ§Ã£o de ParÃ¢metros dos Fornos</h2>
        <p className="text-sm text-texto-secundario mt-1">Defina os valores padrÃ£o e limites operacionais da bateria.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-superficie-elevada border border-madeira/30 rounded-xl space-y-4">
          <div className="flex items-center gap-2 mb-2 text-brasa border-b border-madeira/30 pb-2">
            <ThermometerSun className="w-5 h-5" />
            <h3 className="font-bold">Limites de Temperatura</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Temperatura Ideal (Â°C)</label>
              <input type="number" defaultValue={450} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Temperatura MÃ¡xima (Â°C)</label>
              <input type="number" defaultValue={550} className="bg-fundo border border-red-500/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-red-500" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Temperatura de Fim de Resfriamento (Â°C)</label>
            <input type="number" defaultValue={60} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
        </div>

        <div className="p-5 bg-superficie-elevada border border-madeira/30 rounded-xl space-y-4">
          <div className="flex items-center gap-2 mb-2 text-verde-ambiental border-b border-madeira/30 pb-2">
            <Clock className="w-5 h-5" />
            <h3 className="font-bold">Tempos PadrÃµes (Horas)</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Tempo MÃ©dio de Secagem</label>
              <input type="number" defaultValue={24} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Tempo de CarbonizaÃ§Ã£o</label>
              <input type="number" defaultValue={72} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5 col-span-2">
              <label className="text-xs font-semibold text-texto-secundario">Tempo de Resfriamento Estipulado</label>
              <input type="number" defaultValue={120} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
          </div>
        </div>

        <div className="p-5 bg-superficie-elevada border border-madeira/30 rounded-xl space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2 mb-2 text-ambar border-b border-madeira/30 pb-2">
            <Flame className="w-5 h-5" />
            <h3 className="font-bold">ManutenÃ§Ã£o e Capacidade</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Capacidade PadrÃ£o (kg)</label>
              <input type="number" defaultValue={45000} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Intervalo de Preventiva (Lotes)</label>
              <input type="number" defaultValue={50} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Alerta de ManutenÃ§Ã£o PrÃ©via</label>
              <input type="number" defaultValue={5} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" placeholder="Avisar faltando X lotes" />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-madeira/30 flex justify-end">
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex items-center gap-2 bg-brasa text-fundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Save className="w-4 h-4" />
          Salvar ParÃ¢metros
        </button>
      </div>
    </motion.div>
  );
}


