"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import {
  BookOpen,
  Flame,
  Scale,
  Thermometer,
  ShieldCheck,
  ChevronDown,
  ExternalLink,
  Phone,
  Mail,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/toast";

const GUIDES = [
  {
    title: "Ciclo de Carbonização & Curvas Térmicas",
    description: "Como monitorar as fases de secagem (100°C), pirólise exotérmica (280°-450°C) e resfriamento seguro.",
    icon: Flame,
    color: "text-brasa",
    bg: "bg-brasa/10",
    border: "border-brasa/20",
    readTime: "5 min de leitura",
  },
  {
    title: "Pesagem de Balança & Cálculo de Rendimento",
    description: "Procedimento padrão para pesagem de madeira verde, tara de caminhões e cálculo gravimétrico final.",
    icon: Scale,
    color: "text-ambar",
    bg: "bg-ambar/10",
    border: "border-ambar/20",
    readTime: "4 min de leitura",
  },
  {
    title: "Calibração e Diagnóstico de Termopares",
    description: "Solução de problemas em sensores offline, substituição de cabos de compensação e baterias solares.",
    icon: Thermometer,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    readTime: "6 min de leitura",
  },
  {
    title: "Rastreabilidade Florestal & Emissão ESG",
    description: "Inclusão de número de Guia Florestal (DOF/Sinaflor) e auditoria de origem de madeira plantada.",
    icon: ShieldCheck,
    color: "text-verde-ambiental",
    bg: "bg-verde-ambiental/10",
    border: "border-verde-ambiental/20",
    readTime: "3 min de leitura",
  },
];

const FAQS = [
  {
    q: "O que fazer quando a temperatura de um forno ultrapassa 480°C?",
    a: "Reduza imediatamente a entrada de ar vedando parcialmente as janelas inferiores com barro e certifique-se de que o queimador de gases superior está com tiragem adequada para evitar consumo desnecessário da carga de carvão.",
  },
  {
    q: "Como é calculado o rendimento gravimétrico no CarvoTrack?",
    a: "O rendimento é calculado pela fórmula: (Peso Líquido de Carvão Produzido / Peso Inicial de Madeira Verde Carregada) * 100. Um rendimento ideal para Eucalipto seco gira entre 32% e 35%.",
  },
  {
    q: "Como cadastrar uma nova bateria de fornos na planta?",
    a: "Acesse o módulo 'Fornos' no menu lateral e clique no botão '+ Novo Forno'. Preencha o código identificador, modelo construtivo, capacidade em kg e a unidade produtiva correspondente.",
  },
  {
    q: "Os dados de telemetria funcionam sem internet na fazenda?",
    a: "Sim! Os concentradores de pátio CarvoTrack armazenam até 30 dias de telemetria localmente e realizam a sincronização automática assim que a conexão 4G ou satelital é restabelecida.",
  },
];

export default function AjudaPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const filteredGuides = GUIDES.filter(
    (g) =>
      g.title.toLowerCase().includes(search.toLowerCase()) ||
      g.description.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownloadManual = () => {
    try {
      const manualContent = {
        titulo: "Manual Operacional CarvoTrack OS v2.4",
        revisao: "2026",
        sumario: [
          "1. Introdução à Carbonização Ecológica e Queimadores de Gases",
          "2. Curvas de Pirólise e Controle de Termopares",
          "3. Gestão de Pátio, Balanças e Rendimento Gravimétrico",
          "4. Rastreabilidade Florestal e Relatórios ESG",
        ],
        guias: GUIDES,
        perguntasFrequentes: FAQS,
      };

      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(manualContent, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "Manual_Operacional_CarvoTrack_2026.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      showToast("Manual Operacional baixado com sucesso!", "success");
    } catch {
      showToast("Erro ao baixar manual.", "error");
    }
  };

  return (
    <motion.div
      className="flex flex-col gap-8 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Central de Ajuda & Suporte Técnico"
        description="Guias operacionais, procedimentos padrão de carbonização e suporte para engenheiros e operadores."
      />

      {/* Search Input */}
      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-texto-secundario absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar guias, normas ou dúvidas frequentes..."
          className="w-full bg-superficie border border-madeira/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-texto outline-none focus:border-brasa transition-colors"
        />
      </div>

      {/* Support Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="flex items-center gap-4 p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brasa/10 border border-brasa/30 text-brasa">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-texto">Plantão de Operações</h3>
            <p className="text-xs text-texto-secundario mt-0.5">(31) 3322-1199 &bull; Ramal 4</p>
            <span className="text-[10px] text-verde-ambiental font-semibold">Suporte 24h para usinas</span>
          </div>
        </div>

        <div className="flex items-center gap-4 p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ambar/10 border border-ambar/30 text-ambar">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-texto">Suporte de Engenharia</h3>
            <p className="text-xs text-texto-secundario mt-0.5">suporte@carvotrack.com</p>
            <span className="text-[10px] text-texto-secundario">Resposta em até 2 horas</span>
          </div>
        </div>

        <div className="flex items-center gap-4 p-5 rounded-2xl bg-superficie border border-madeira/50">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-verde-ambiental/10 border border-verde-ambiental/30 text-verde-ambiental">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-texto">Manual Operacional</h3>
            <p className="text-xs text-texto-secundario mt-0.5">Versão 2.4 (Revisada 2026)</p>
            <button
              onClick={handleDownloadManual}
              className="text-[10px] text-verde-ambiental font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Baixar Manual JSON <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Operational Guides Grid */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
          Guias Operacionais da Plataforma
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGuides.map((guide) => {
            const Icon = guide.icon;
            return (
              <div
                key={guide.title}
                className="flex flex-col justify-between p-5 rounded-2xl bg-superficie border border-madeira/50 hover:border-madeira-clara transition-all group cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${guide.bg} border ${guide.border} ${guide.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-texto group-hover:text-brasa transition-colors">
                      {guide.title}
                    </h3>
                  </div>
                  <p className="text-xs text-texto-secundario leading-relaxed">
                    {guide.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-madeira/30 flex items-center justify-between text-[11px] text-texto-secundario">
                  <span>{guide.readTime}</span>
                  <span className="text-brasa font-bold group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5">
                    Acessar guia &rarr;
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="flex flex-col bg-superficie rounded-2xl border border-madeira/50 p-5 lg:p-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-texto-secundario mb-4">
          Perguntas Frequentes (FAQ)
        </h3>

        <div className="divide-y divide-madeira/30">
          {filteredFaqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index} className="py-4">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left gap-4 group cursor-pointer"
                >
                  <span className="text-sm font-bold text-texto group-hover:text-brasa transition-colors">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-texto-secundario transition-transform shrink-0",
                      isOpen && "rotate-180 text-brasa"
                    )}
                  />
                </button>
                {isOpen && (
                  <p className="text-xs text-texto-secundario leading-relaxed mt-2.5 pl-0 pr-4">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
