"use client";
import { showToast } from "@/lib/toast";

import { Bell, ChevronDown, Menu, PanelLeft } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useSidebar } from "@/contexts/sidebar-context";

export function Header() {
  const { user } = useAuth();
  const { toggleSidebar, toggleMobileSidebar, isCollapsed } = useSidebar();
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  };

  return (
    <header className="sticky top-0 z-40 flex h-20 shrink-0 items-center gap-x-4 border-b border-madeira bg-carvao-profundo/80 backdrop-blur-md px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      {/* Botão para abrir menu no mobile */}
      <button 
        onClick={toggleMobileSidebar}  
        type="button" 
        title="Abrir menu"
        className="-m-2.5 p-2.5 text-texto-secundario hover:text-texto lg:hidden rounded-lg transition-colors"
      >
        <span className="sr-only">Abrir sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Botão para alternar recolhimento da sidebar no desktop */}
      <button
        onClick={toggleSidebar}
        type="button"
        title={isCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
        className="hidden lg:flex items-center justify-center p-2 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie transition-colors border border-madeira/50"
      >
        <span className="sr-only">{isCollapsed ? "Expandir menu" : "Recolher menu"}</span>
        <PanelLeft className="h-5 w-5" />
      </button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 flex-col justify-center">
          <h1 className="text-xl font-bold text-texto tracking-tight hidden sm:block">
            {getGreeting()}, {user?.name?.split(" ")[0] ?? "Usuário"}
          </h1>
          <p className="text-sm text-texto-secundario hidden sm:block">
            Acompanhe em tempo real a sua operação
          </p>
        </div>

        
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-superficie border border-madeira/50 cursor-pointer hover:bg-superficie-elevada transition-colors">
            <span className="text-sm font-medium text-texto">{user?.unitName ?? "Unidade Matriz"}</span>
            <ChevronDown className="h-4 w-4 text-texto-secundario" />
          </div>

          <button onClick={() => showToast("Funcionalidade em desenvolvimento.", "warning")} 
            type="button"
            className="relative rounded-full bg-superficie p-2.5 text-texto-secundario hover:text-texto hover:bg-superficie-elevada transition-colors border border-madeira/50"
          >
            <span className="sr-only">Ver notificaÃ§Ãµes</span>
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-brasa" />
          </button>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-madeira" aria-hidden="true" />

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-superficie/50 border border-verde-ambiental/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-verde-ambiental opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-verde-ambiental"></span>
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-verde-ambiental">
              Ao vivo
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}


