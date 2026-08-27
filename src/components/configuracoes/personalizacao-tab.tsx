"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { Save, Image as ImageIcon, Palette } from "lucide-react";

export function PersonalizacaoTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">PersonalizaÃ§Ã£o Visual</h2>
        <p className="text-sm text-texto-secundario mt-1">Ajuste o logotipo, cores e elementos visuais para combinar com sua marca.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-texto-secundario" /> MÃ­dia e Logos
          </h3>
          
          <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-texto-secundario">Logo Principal do Sistema</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-superficie border border-madeira/50 flex items-center justify-center overflow-hidden">
                <span className="font-bold text-brasa text-xl">CT</span>
              </div>
              <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="px-4 py-2 text-xs font-bold text-texto bg-superficie-elevada border border-madeira/50 rounded-lg hover:bg-superficie transition-colors">
                Alterar Imagem
              </button>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-texto-secundario">Imagem da Tela de Login</label>
            <div className="flex items-center gap-4">
              <div className="w-32 h-16 rounded-xl bg-superficie border border-madeira/50 flex items-center justify-center overflow-hidden">
                <ImageIcon className="w-6 h-6 text-madeira-clara/50" />
              </div>
              <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="px-4 py-2 text-xs font-bold text-texto bg-superficie-elevada border border-madeira/50 rounded-lg hover:bg-superficie transition-colors">
                Fazer Upload
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
            <Palette className="w-4 h-4 text-texto-secundario" /> Paleta de Cores
          </h3>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Cor PrimÃ¡ria (Marca)</label>
            <div className="flex gap-2">
              <input type="color" defaultValue="#C86B32" className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent" />
              <input type="text" defaultValue="#C86B32" className="flex-1 bg-fundo border border-madeira/50 rounded-xl px-4 py-2 text-sm outline-none focus:border-brasa" />
            </div>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Cor SecundÃ¡ria</label>
            <div className="flex gap-2">
              <input type="color" defaultValue="#4CAF50" className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent" />
              <input type="text" defaultValue="#4CAF50" className="flex-1 bg-fundo border border-madeira/50 rounded-xl px-4 py-2 text-sm outline-none focus:border-brasa" />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-madeira/30 flex justify-end">
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex items-center gap-2 bg-brasa text-fundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Save className="w-4 h-4" />
          Aplicar Identidade Visual
        </button>
      </div>
    </motion.div>
  );
}


