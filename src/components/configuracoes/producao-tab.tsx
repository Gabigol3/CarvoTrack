"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { Save, TrendingUp, BarChart4 } from "lucide-react";

export function ProducaoTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">ParÃ¢metros de ProduÃ§Ã£o e KPIs</h2>
        <p className="text-sm text-texto-secundario mt-1">Defina as metas e mÃ©tricas ideais para alimentar os dashboards de rendimento.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-texto-secundario" /> Metas de ProduÃ§Ã£o (CarvÃ£o)
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Meta DiÃ¡ria (kg)</label>
              <input type="number" defaultValue={25000} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Meta Semanal (kg)</label>
              <input type="number" defaultValue={175000} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5 col-span-2">
              <label className="text-xs font-semibold text-texto-secundario">Meta Mensal (kg)</label>
              <input type="number" defaultValue={700000} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
            <BarChart4 className="w-4 h-4 text-texto-secundario" /> Indicadores de EficiÃªncia
          </h3>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">EficiÃªncia GravimÃ©trica MÃ­nima (%)</label>
            <input type="number" defaultValue={30} step="0.1" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Tempo MÃ¡x. (Horas)</label>
              <input type="number" defaultValue={240} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Tempo MÃ­n. (Horas)</label>
              <input type="number" defaultValue={168} className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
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


