"use client";
import { showToast } from "@/lib/toast";

import { motion } from "framer-motion";
import { DatabaseZap, RefreshCw, Trash2, Server } from "lucide-react";

export function BancoDadosTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Banco de Dados</h2>
        <p className="text-sm text-texto-secundario mt-1">EstatÃ­sticas, consumo de espaÃ§o e manutenÃ§Ã£o do banco de dados (PostgreSQL/Supabase).</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario">Total de Registros</p>
          <p className="text-2xl font-bold text-texto">12.458</p>
        </div>
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario">Tamanho Atual (DB)</p>
          <p className="text-2xl font-bold text-texto">142 MB</p>
        </div>
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario">Tamanho Limite</p>
          <p className="text-2xl font-bold text-texto">2 GB</p>
        </div>
        <div className="p-4 bg-superficie-elevada border border-madeira/30 rounded-xl">
          <p className="text-xs text-texto-secundario">VersÃ£o Postgres</p>
          <p className="text-2xl font-bold text-texto">15.4</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
          <Server className="w-4 h-4 text-texto-secundario" /> OperaÃ§Ãµes de ManutenÃ§Ã£o
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 border border-madeira/30 rounded-xl bg-superficie flex flex-col justify-between h-full">
            <div>
              <div className="p-2.5 rounded-lg bg-verde-ambiental/10 text-verde-ambiental w-max mb-3">
                <DatabaseZap className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-texto">Otimizar Consultas (VACUUM)</h4>
              <p className="text-xs text-texto-secundario mt-1 mb-4">Reorganiza Ã­ndices e remove tuplas mortas, melhorando a performance das dashboards.</p>
            </div>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="w-full py-2 bg-superficie border border-madeira/50 rounded-lg text-xs font-bold text-texto hover:bg-superficie-elevada transition-colors">
              Rodar OtimizaÃ§Ã£o
            </button>
          </div>

          <div className="p-5 border border-madeira/30 rounded-xl bg-superficie flex flex-col justify-between h-full">
            <div>
              <div className="p-2.5 rounded-lg bg-ambar/10 text-ambar w-max mb-3">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-texto">Reindexar Dados</h4>
              <p className="text-xs text-texto-secundario mt-1 mb-4">ReconstrÃ³i os Ã­ndices do zero caso buscas na tela de lotes estejam lentas.</p>
            </div>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="w-full py-2 bg-superficie border border-madeira/50 rounded-lg text-xs font-bold text-texto hover:bg-superficie-elevada transition-colors">
              Reindexar Tabelas
            </button>
          </div>

          <div className="p-5 border border-red-500/20 rounded-xl bg-red-500/5 flex flex-col justify-between h-full">
            <div>
              <div className="p-2.5 rounded-lg bg-red-500/10 text-red-500 w-max mb-3">
                <Trash2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-red-500">Limpar Cache / Dados Ã“rfÃ£os</h4>
              <p className="text-xs text-texto-secundario mt-1 mb-4">Apaga logs antigos, tokens expirados e otimiza espaÃ§o de disco.</p>
            </div>
            <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")}  className="w-full py-2 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors">
              Limpar Cache
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


