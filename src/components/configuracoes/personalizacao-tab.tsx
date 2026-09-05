"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Save, Image as ImageIcon, Palette, Upload } from "lucide-react";
import Image from "next/image";
import { showToast } from "@/lib/toast";

const STORAGE_KEY = "carvotrack_custom_theme_v1";

export function PersonalizacaoTab() {
  const [primaryColor, setPrimaryColor] = useState(() => {
    if (typeof window === "undefined") return "#C86B32";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.primaryColor) return data.primaryColor;
      }
      return "#C86B32";
    } catch {
      return "#C86B32";
    }
  });

  const [secondaryColor, setSecondaryColor] = useState(() => {
    if (typeof window === "undefined") return "#849B62";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.secondaryColor) return data.secondaryColor;
      }
      return "#849B62";
    } catch {
      return "#849B62";
    }
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(() => {
    if (typeof window === "undefined") return "/logo.png";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.logoPreview) return data.logoPreview;
      }
      return "/logo.png";
    } catch {
      return "/logo.png";
    }
  });

  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setLogoPreview(result);
      showToast("Logo carregado para pré-visualização.", "info");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ primaryColor, secondaryColor, logoPreview })
      );
      showToast("Identidade visual personalizada aplicada com sucesso!", "success");
    } catch {
      showToast("Erro ao salvar personalização visual.", "error");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-texto">Personalização Visual e Marca</h2>
        <p className="text-sm text-texto-secundario mt-1">
          Ajuste o logotipo, paleta de cores operacionais e elementos visuais da sua planta.
        </p>
      </div>

      <input
        type="file"
        ref={logoInputRef}
        onChange={handleLogoUpload}
        accept="image/*"
        className="hidden"
      />

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-texto-secundario" /> Logotipo & Imagens
            </h3>
            
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-texto-secundario">Logo Principal da Empresa</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-superficie-elevada border border-madeira/50 flex items-center justify-center overflow-hidden p-2 shadow-inner">
                  {logoPreview ? (
                    <Image
                      src={logoPreview}
                      alt="Logo da empresa"
                      width={48}
                      height={48}
                      className="w-full h-full object-contain"
                      unoptimized
                    />
                  ) : (
                    <span className="font-bold text-brasa text-xl">CT</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-texto bg-superficie-elevada border border-madeira/50 rounded-xl hover:bg-superficie transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Alterar Imagem
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-texto border-b border-madeira/30 pb-2 flex items-center gap-2">
              <Palette className="w-4 h-4 text-texto-secundario" /> Paleta de Cores Operacionais
            </h3>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Cor Primária (Brasa / Acento)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2 text-sm text-texto outline-none focus:border-brasa"
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-texto-secundario">Cor Secundária (Ambiental / Verde)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="flex-1 bg-superficie-elevada border border-madeira/50 rounded-xl px-4 py-2 text-sm text-texto outline-none focus:border-brasa"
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
            Aplicar Identidade Visual
          </button>
        </div>
      </form>
    </motion.div>
  );
}


