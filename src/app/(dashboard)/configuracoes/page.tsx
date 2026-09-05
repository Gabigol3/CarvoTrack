"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building,
  Users,
  TrendingUp,
  Flame,
  TreePine,
  Truck,
  BellRing,
  Map,
  Palette,
  Plug,
  ShieldCheck,
  FileText,
  Database,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

// Importando todos os componentes das abas
import { DashboardTab } from "@/components/configuracoes/dashboard-tab";
import { GeralTab } from "@/components/configuracoes/geral-tab";
import { UsuariosTab } from "@/components/configuracoes/usuarios-tab";
import { FornosTab } from "@/components/configuracoes/fornos-tab";
import { MadeiraTab } from "@/components/configuracoes/madeira-tab";
import { FornecedoresTab } from "@/components/configuracoes/fornecedores-tab";
import { AlertasTab } from "@/components/configuracoes/alertas-tab";
import { SegurancaTab } from "@/components/configuracoes/seguranca-tab";
import { LogsTab } from "@/components/configuracoes/logs-tab";
import { MapaTab } from "@/components/configuracoes/mapa-tab";
import { PersonalizacaoTab } from "@/components/configuracoes/personalizacao-tab";
import { IntegracoesTab } from "@/components/configuracoes/integracoes-tab";
import { ProducaoTab } from "@/components/configuracoes/producao-tab";
import { BancoDadosTab } from "@/components/configuracoes/banco-dados-tab";

type TabId = 
  | "dashboard" | "geral" | "usuarios" | "producao" 
  | "fornos" | "madeira" | "fornecedores" 
  | "alertas" | "mapa" | "personalizacao" 
  | "integracoes" | "seguranca" | "logs" | "bancodados";

interface MenuCategory {
  title: string;
  items: { id: TabId; label: string; icon: LucideIcon }[];
}

const MENU_CATEGORIES: MenuCategory[] = [
  {
    title: "Painel Principal",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    ]
  },
  {
    title: "Administração",
    items: [
      { id: "geral", label: "Geral", icon: Building },
      { id: "usuarios", label: "Gestão de Usuários", icon: Users },
      { id: "producao", label: "Metas e Produção", icon: TrendingUp },
    ]
  },
  {
    title: "Cadastros Base",
    items: [
      { id: "fornos", label: "Parâmetros dos Fornos", icon: Flame },
      { id: "madeira", label: "Tipos de Madeira", icon: TreePine },
      { id: "fornecedores", label: "Fornecedores", icon: Truck },
    ]
  },
  {
    title: "Sistema & Visual",
    items: [
      { id: "alertas", label: "Central de Alertas", icon: BellRing },
      { id: "mapa", label: "Configuração do Mapa", icon: Map },
      { id: "personalizacao", label: "Personalização", icon: Palette },
    ]
  },
  {
    title: "Segurança & Dados",
    items: [
      { id: "integracoes", label: "Integrações (APIs)", icon: Plug },
      { id: "seguranca", label: "Segurança & Backup", icon: ShieldCheck },
      { id: "logs", label: "Logs e Auditoria", icon: FileText },
      { id: "bancodados", label: "Banco de Dados", icon: Database },
    ]
  }
];

export default function ConfiguracoesPage() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const renderActiveTab = () => {
    switch (activeTab) {
      case "dashboard": return <DashboardTab />;
      case "geral": return <GeralTab />;
      case "usuarios": return <UsuariosTab />;
      case "producao": return <ProducaoTab />;
      case "fornos": return <FornosTab />;
      case "madeira": return <MadeiraTab />;
      case "fornecedores": return <FornecedoresTab />;
      case "alertas": return <AlertasTab />;
      case "mapa": return <MapaTab />;
      case "personalizacao": return <PersonalizacaoTab />;
      case "integracoes": return <IntegracoesTab />;
      case "seguranca": return <SegurancaTab />;
      case "logs": return <LogsTab />;
      case "bancodados": return <BancoDadosTab />;
      default: return <DashboardTab />;
    }
  };

  const getActiveTabLabel = () => {
    for (const category of MENU_CATEGORIES) {
      const item = category.items.find(i => i.id === activeTab);
      if (item) return item.label;
    }
    return "Configurações";
  };

  return (
    <motion.div
      className="flex flex-col gap-6 pb-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHeader
        title="Centro Administrativo"
        description="Gerencie todos os aspectos do CarvoTrack: usuários, produção, cadastros e segurança em um só lugar."
      />

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Toggle Menu Mobile */}
        <div className="lg:hidden">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex items-center justify-between w-full bg-superficie rounded-xl border border-madeira/50 p-4 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-texto-secundario">Navegando em:</span>
              <span className="text-sm font-bold text-brasa">{getActiveTabLabel()}</span>
            </div>
            {isMobileMenuOpen ? <X className="w-5 h-5 text-texto" /> : <Menu className="w-5 h-5 text-texto" />}
          </button>
        </div>

        {/* Sidebar de Navegação */}
        <div className={cn(
          "flex-shrink-0 flex flex-col gap-6 transition-all duration-300 relative",
          isSidebarCollapsed ? "w-20" : "w-full lg:w-72",
          isMobileMenuOpen ? "flex" : "hidden lg:flex"
        )}>
          {/* Botão de recolher/expandir (apenas desktop) */}
          <div className="hidden lg:flex items-center justify-end mb-2 px-2">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1.5 hover:bg-superficie rounded-lg text-texto-secundario hover:text-texto transition-colors border border-transparent hover:border-madeira/50"
              title={isSidebarCollapsed ? "Expandir menu" : "Recolher menu"}
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {MENU_CATEGORIES.map((category, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              {!isSidebarCollapsed && (
                <h3 className="text-[10px] font-bold text-texto-secundario uppercase tracking-wider mb-2 px-2">
                  {category.title}
                </h3>
              )}
              {category.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center justify-between py-2.5 rounded-lg text-sm transition-all text-left w-full group",
                      isSidebarCollapsed ? "px-0 justify-center" : "px-3",
                      isActive
                        ? "bg-superficie-elevada border border-madeira-clara text-brasa shadow-sm font-bold"
                        : "text-texto hover:bg-superficie-elevada font-medium border border-transparent"
                    )}
                  >
                    <div className={cn("flex items-center", isSidebarCollapsed ? "justify-center w-full" : "gap-3")}>
                      <Icon className={cn("w-4 h-4", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </div>
                    {!isSidebarCollapsed && isActive && <ChevronRight className="w-4 h-4 text-brasa" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Área de Conteúdo Principal */}
        <div className="flex-1 bg-superficie rounded-2xl border border-madeira/50 p-6 lg:p-8 shadow-xl min-h-[600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              {renderActiveTab()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
