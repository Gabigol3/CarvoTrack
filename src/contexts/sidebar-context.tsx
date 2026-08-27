"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface SidebarContextType {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  setCollapsed: (collapsed: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Carregar estado do localStorage apenas no cliente
  useEffect(() => {
    setIsMounted(true);
    const stored = localStorage.getItem("carvotrack_sidebar_collapsed");
    if (stored === "true") {
      setIsCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("carvotrack_sidebar_collapsed", next.toString());
      return next;
    });
  };

  const setCollapsed = (collapsed: boolean) => {
    setIsCollapsed(collapsed);
    localStorage.setItem("carvotrack_sidebar_collapsed", collapsed.toString());
  };

  // Previne renderização do HTML sem o valor final de collaped (evita flickering severo se desejável)
  // Mas para o layout não quebrar no SSR, passamos o estado initial false no servidor e o hidratamos.
  
  return (
    <SidebarContext.Provider value={{ isCollapsed, toggleSidebar, setCollapsed }}>
      {/* Ocultamos via CSS para não dar flash de layout na transição se preferível, mas manteremos simples por enquanto */}
      <div className={isMounted ? "contents" : "contents opacity-0 transition-opacity duration-300"}>
         {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
