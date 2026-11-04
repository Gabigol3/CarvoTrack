"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, Building2 } from "lucide-react";
import { showToast } from "@/lib/toast";
import { ModernSelect } from "@/components/shared/modern-select";

const STORAGE_KEY = "carvotrack_general_settings_v1";

const DEFAULT_SETTINGS = {
  companyName: "Carvoaria Irmãos Silva",
  cnpj: "12.345.678/0001-99",
  technicalLead: "Carlos Roberto",
  cityUf: "Curvelo / MG",
  phone: "(38) 99999-1234",
  email: "contato@carvoaria.com.br",
  unitMeasure: "Quilogramas (kg)",
  timezone: "Brasília (BRT/BRST)",
  theme: "Modo Escuro (Carvão)",
};

export function GeralTab() {
  const [form, setForm] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setForm(JSON.parse(stored));
      }
    } catch {
      // Ignorar
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
      showToast("Configurações gerais salvas com sucesso!", "success");
    } catch {
      showToast("Erro ao salvar configurações.", "error");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-brasa/10 text-brasa border border-brasa/20">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-texto">Configurações Gerais da Empresa</h2>
          <p className="text-sm text-texto-secundario mt-0.5">
            Informações cadastrais, dados operacionais e preferências regionais da planta.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Identificação</h3>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Nome da Empresa / Razão Social</label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">CNPJ</label>
              <input
                type="text"
                value={form.cnpj}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Responsável Técnico / Engenheiro</label>
              <input
                type="text"
                value={form.technicalLead}
                onChange={(e) => setForm({ ...form, technicalLead: e.target.value })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Localização & Contato</h3>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Cidade / UF</label>
              <input
                type="text"
                value={form.cityUf}
                onChange={(e) => setForm({ ...form, cityUf: e.target.value })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Telefone de Contato</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">E-mail Comercial</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2.5 text-sm text-texto outline-none focus:border-brasa"
              />
            </div>
          </div>

          <div className="space-y-4 md:col-span-2">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2">Preferências Globais do Sistema</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <ModernSelect
                  label="Unidade de Medida Padrão"
                  value={form.unitMeasure}
                  onChange={(val) => setForm({ ...form, unitMeasure: val })}
                  options={[
                    { value: "Quilogramas (kg)", label: "Quilogramas (kg)" },
                    { value: "Toneladas (t)", label: "Toneladas (t)" },
                    { value: "Metros Cúbicos (m³)", label: "Metros Cúbicos (m³)" },
                  ]}
                />
              </div>
              <div>
                <ModernSelect
                  label="Fuso Horário"
                  value={form.timezone}
                  onChange={(val) => setForm({ ...form, timezone: val })}
                  options={[
                    { value: "Brasília (BRT/BRST)", label: "Brasília (BRT/BRST)" },
                    { value: "Amazonas (AMT)", label: "Amazonas (AMT)" },
                  ]}
                />
              </div>
              <div>
                <ModernSelect
                  label="Tema da Interface"
                  value={form.theme}
                  onChange={(val) => setForm({ ...form, theme: val })}
                  options={[
                    { value: "Modo Escuro (Carvão)", label: "Modo Escuro (Carvão)" },
                    { value: "Alto Contraste Industrial", label: "Alto Contraste Industrial" },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-madeira/30 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-brasa text-carvao-profundo font-bold px-6 py-2.5 rounded-xl hover:bg-brasa/90 transition-all shadow-md active:scale-98"
          >
            <Save className="w-4 h-4" />
            Salvar Configurações
          </button>
        </div>
      </form>
    </motion.div>
  );
}


