"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { Save } from "lucide-react";

export function GeralTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">ConfiguraÃ§Ãµes Gerais</h2>
        <p className="text-sm text-texto-secundario mt-1">InformaÃ§Ãµes bÃ¡sicas e operacionais da empresa.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">IdentificaÃ§Ã£o</h3>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Nome da Empresa</label>
            <input type="text" defaultValue="Carvoaria IrmÃ£os Silva" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">CNPJ</label>
            <input type="text" defaultValue="12.345.678/0001-99" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">ResponsÃ¡vel TÃ©cnico</label>
            <input type="text" defaultValue="Carlos Roberto" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">LocalizaÃ§Ã£o & Contato</h3>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Cidade / UF</label>
            <input type="text" defaultValue="Curvelo / MG" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">Telefone de Contato</label>
            <input type="text" defaultValue="(38) 99999-1234" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-texto-secundario">E-mail Comercial</label>
            <input type="email" defaultValue="contato@carvoaria.com.br" className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa" />
          </div>
        </div>

        <div className="space-y-4 md:col-span-2">
          <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">PreferÃªncias do Sistema</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Unidade de Medida PadrÃ£o</label>
              <select className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa">
                <option>Quilogramas (kg)</option>
                <option>Toneladas (t)</option>
                <option>Metros CÃºbicos (mÂ³)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Fuso HorÃ¡rio</label>
              <select className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa">
                <option>BrasÃ­lia (BRT/BRST)</option>
                <option>Amazonas (AMT)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Tema da Interface</label>
              <select className="bg-fundo border border-madeira/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brasa">
                <option>Sincronizar com o sistema</option>
                <option>Modo Claro</option>
                <option>Modo Escuro</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-madeira/30 flex justify-end">
        <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="flex items-center gap-2 bg-brasa text-fundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all">
          <Save className="w-4 h-4" />
          Salvar ConfiguraÃ§Ãµes
        </button>
      </div>
    </motion.div>
  );
}


