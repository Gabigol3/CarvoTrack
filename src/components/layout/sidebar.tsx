"use client";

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
  Map,
  Percent,
  Cpu,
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
      { name: "Mapa", href: "/mapa", icon: Map, implemented: true },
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
  const { isCollapsed, toggleSidebar } = useSidebar();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside 
      className={cn(
        "hidden flex-col bg-carvao border-r border-madeira lg:flex fixed inset-y-0 z-50 transition-[width] duration-300 ease-in-out",
        isCollapsed ? "w-[80px]" : "w-[260px]"
      )}
    >
      {/* Header / Logo */}
      <div className={cn("flex h-16 items-center border-b border-madeira/50 transition-all overflow-hidden", isCollapsed ? "px-0 justify-center" : "px-6")}>
        <div className={cn("transition-opacity duration-200 flex justify-center w-full", isCollapsed ? "opacity-0 hidden" : "opacity-100 block")}>
          {!isCollapsed && <Logo />}
        </div>
        {isCollapsed && (
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-brasa/20 border border-brasa/30 text-brasa font-bold shrink-0">
            CT
          </div>
        )}
      </div>

      {/* Nav Links */}
      <div className={cn("flex-1 overflow-y-auto py-6 custom-scrollbar flex flex-col gap-6", isCollapsed ? "px-2" : "px-3")}>
        
        {navGroups.map((group, idx) => (
          <div key={group.title} className="flex flex-col">
            {/* Título do grupo ou Divisor */}
            {!isCollapsed ? (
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
                    title={isCollapsed ? item.name : undefined}
                    className={cn(
                      "flex items-center rounded-lg py-2 text-sm font-medium transition-all group overflow-hidden relative",
                      isActive
                        ? "bg-superficie-elevada text-brasa border-l-2 border-brasa"
                        : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent",
                      isCollapsed ? "justify-center px-0" : "gap-3 px-3"
                    )}
                  >
                    <Icon className={cn("shrink-0", isCollapsed ? "w-6 h-6" : "w-5 h-5", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                    {!isCollapsed && (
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

        <div className={cn("h-px bg-madeira/50", isCollapsed ? "mx-2" : "mx-3 mt-2")} />

        <nav className="flex flex-col gap-1">
          {secondaryNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                title={isCollapsed ? item.name : undefined}
                className={cn(
                  "flex items-center rounded-lg py-2 text-sm font-medium transition-all group overflow-hidden",
                  isActive
                    ? "bg-superficie-elevada text-brasa border-l-2 border-brasa"
                    : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent",
                  isCollapsed ? "justify-center px-0" : "gap-3 px-3"
                )}
              >
                <Icon className={cn("shrink-0", isCollapsed ? "w-6 h-6" : "w-5 h-5", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Toggle & Profile */}
      <div className={cn("p-4 mt-auto border-t border-madeira/50 flex flex-col gap-3 transition-all", isCollapsed ? "items-center" : "")}>
        
        {/* Toggle Button */}
        <button
          onClick={toggleSidebar}
          title={isCollapsed ? "Expandir menu" : "Recolher menu"}
          className={cn(
            "flex items-center rounded-lg transition-colors text-texto-secundario hover:text-texto hover:bg-superficie/50 w-full",
            isCollapsed ? "justify-center py-2" : "gap-3 px-3 py-2"
          )}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="w-5 h-5 shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium whitespace-nowrap">Recolher Menu</span>
            </>
          )}
        </button>

        {/* Profile / Logout */}
        {!isCollapsed ? (
          <>
            <Link
              href="/perfil"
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
              title="Perfil"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30 hover:bg-brasa/30 transition-colors"
            >
              {user?.avatarInitials ?? "CT"}
            </Link>
            <button
              onClick={handleLogout}
              title="Sair da conta"
              className="flex items-center justify-center rounded-lg p-2 text-texto-secundario hover:text-red-400 hover:bg-red-500/10 transition-colors w-full"
            >
              <LogOut className="w-5 h-5 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
