"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  BarChart3,
  Flame,
  Boxes,
  Activity,
  Truck,
  ClipboardList,
  Package,
  Leaf,
  FileText,
  Settings,
  Users,
  HelpCircle,
  LogOut,
  Percent,
  Cpu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS } from "@/types/user";
import { useSidebar } from "@/contexts/sidebar-context";

const navGroups = [
  {
    title: "Principal",
    items: [
      { name: "Visão Geral", href: "/visao-geral", icon: Home, implemented: true },
    ]
  },
  {
    title: "Operação",
    items: [
      { name: "Fornos", href: "/fornos", icon: Flame, implemented: true },
      { name: "Lotes", href: "/lotes", icon: Boxes, implemented: true },
      { name: "Sensores IoT", href: "/sensores", icon: Cpu, implemented: true },
      { name: "Monitoramento", href: "/monitoramento", icon: Activity, implemented: true },
    ]
  },
  {
    title: "Logística",
    items: [
      { name: "Encomendas", href: "/encomendas", icon: ClipboardList, implemented: true },
      { name: "Estoques", href: "/estoques", icon: Package, implemented: true },
      { name: "Transporte", href: "/transporte", icon: Truck, implemented: true },
    ]
  },
  {
    title: "Performance",
    items: [
      { name: "Produção", href: "/producao", icon: BarChart3, implemented: true },
      { name: "Rendimento", href: "/rendimento", icon: Percent, implemented: true },
      { name: "Sustentabilidade", href: "/sustentabilidade", icon: Leaf, implemented: true },
      { name: "Relatórios", href: "/relatorios", icon: FileText, implemented: true },
    ]
  }
];

const secondaryNav = [
  { name: "Configurações", href: "/configuracoes", icon: Settings },
  { name: "Usuários e Acessos", href: "/usuarios", icon: Users },
  { name: "Ajuda", href: "/ajuda", icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { isCollapsed, toggleSidebar, isMobileOpen, closeMobileSidebar } = useSidebar();
  const [isHovered, setIsHovered] = useState(false);

  // No desktop, se estiver colapsado, ao passar o mouse expande temporariamente para visualização
  const isVisualExpanded = !isCollapsed || isHovered;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const renderNavContent = (isCompact: boolean) => (
    <>
      {/* Header / Logo */}
      <div className={cn(
        "flex h-16 items-center border-b border-madeira/50 transition-all select-none", 
        isCompact ? "px-0 justify-center" : "px-5 justify-between"
      )}>
        {!isCompact ? (
          <div className="flex items-center justify-between w-full">
            <Link 
              href="/visao-geral" 
              onClick={closeMobileSidebar}
              className="flex items-center hover:opacity-90 transition-opacity"
              title="Ir para Visão Geral"
            >
              <Logo />
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSidebar();
              }}
              title={isCollapsed ? "Fixar menu expandido" : "Fixar menu compacto"}
              className="hidden lg:flex p-1.5 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie/80 transition-colors border border-transparent hover:border-madeira/50"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/visao-geral"
            title="Ir para Visão Geral"
            className="flex items-center justify-center h-10 w-10 rounded-xl bg-brasa/20 border border-brasa/40 text-brasa font-bold shrink-0 hover:bg-brasa/30 hover:scale-105 transition-all shadow-sm"
          >
            CT
          </Link>
        )}
      </div>

      {/* Nav Links */}
      <div className={cn("flex-1 overflow-y-auto py-5 custom-scrollbar flex flex-col gap-6", isCompact ? "px-2" : "px-3")}>
        {navGroups.map((group, idx) => (
          <div key={group.title} className="flex flex-col">
            {!isCompact ? (
              <span className="text-[10px] font-bold text-texto-secundario uppercase tracking-wider mb-2 px-3">
                {group.title}
              </span>
            ) : (
              idx !== 0 && <div className="h-px bg-madeira/50 mx-2 mb-3 mt-1" />
            )}
            
            <nav className="flex flex-col gap-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={closeMobileSidebar}
                    title={isCompact ? item.name : undefined}
                    className={cn(
                      "flex items-center rounded-lg py-2.5 text-sm font-medium transition-all group overflow-hidden relative",
                      isActive
                        ? "bg-superficie-elevada text-brasa border-l-2 border-brasa font-semibold shadow-sm"
                        : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent",
                      isCompact ? "justify-center px-0" : "gap-3 px-3"
                    )}
                  >
                    <Icon className={cn("shrink-0", isCompact ? "w-5 h-5" : "w-5 h-5", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                    {!isCompact && (
                      <>
                        <span className="flex-1 whitespace-nowrap">{item.name}</span>
                        {!item.implemented && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-ambar/10 text-ambar/70 border border-ambar/20 shrink-0">
                            BETA
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}

        <div className={cn("h-px bg-madeira/50", isCompact ? "mx-2" : "mx-3 mt-2")} />

        <nav className="flex flex-col gap-1">
          {secondaryNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={closeMobileSidebar}
                title={isCompact ? item.name : undefined}
                className={cn(
                  "flex items-center rounded-lg py-2.5 text-sm font-medium transition-all group overflow-hidden",
                  isActive
                    ? "bg-superficie-elevada text-brasa border-l-2 border-brasa font-semibold"
                    : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent",
                  isCompact ? "justify-center px-0" : "gap-3 px-3"
                )}
              >
                <Icon className={cn("shrink-0", isCompact ? "w-5 h-5" : "w-5 h-5", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                {!isCompact && <span className="whitespace-nowrap">{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Profile */}
      <div className={cn("p-4 mt-auto border-t border-madeira/50 flex flex-col gap-3 transition-all", isCompact ? "items-center" : "")}>
        {!isCompact ? (
          <>
            <Link
              href="/perfil"
              onClick={closeMobileSidebar}
              className="w-full flex items-center gap-3 rounded-xl bg-superficie p-3 hover:bg-superficie-elevada transition-colors border border-madeira/50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30">
                {user?.avatarInitials ?? "CT"}
              </div>
              <div className="flex flex-1 flex-col items-start text-left overflow-hidden">
                <span className="text-sm font-semibold text-texto truncate w-full">{user?.name ?? "Usuário"}</span>
                <span className="text-xs text-texto-secundario truncate w-full">
                  {user ? USER_ROLE_LABELS[user.role] : ""}
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-texto-secundario hover:text-red-400 hover:bg-red-500/10 transition-colors w-full"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">Sair da conta</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-3 items-center w-full">
            <Link
              href="/perfil"
              title="Perfil do Usuário"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30 hover:bg-brasa/30 transition-colors"
            >
              {user?.avatarInitials ?? "CT"}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sair da conta"
              className="flex items-center justify-center rounded-lg p-2 text-texto-secundario hover:text-red-400 hover:bg-red-500/10 transition-colors w-full"
            >
              <LogOut className="w-5 h-5 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Sidebar Desktop com Hover Inteligente */}
      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "hidden flex-col bg-carvao border-r border-madeira lg:flex fixed inset-y-0 z-50 transition-all duration-300 ease-in-out",
          isVisualExpanded ? "w-[260px] shadow-2xl" : "w-[80px] shadow-md"
        )}
      >
        {renderNavContent(!isVisualExpanded)}
      </aside>

      {/* Drawer Mobile com Backdrop Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div 
            onClick={closeMobileSidebar}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            aria-hidden="true"
          />
          {/* Drawer Lateral */}
          <div className="relative flex flex-col w-[280px] max-w-[85vw] h-full bg-carvao border-r border-madeira shadow-2xl z-50 animate-in slide-in-from-left duration-300">
            <div className="absolute top-4 right-4 z-50">
              <button
                type="button"
                onClick={closeMobileSidebar}
                className="p-2 rounded-lg text-texto-secundario hover:text-texto hover:bg-superficie transition-colors"
                title="Fechar menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavContent(false)}
          </div>
        </div>
      )}
    </>
  );
}



