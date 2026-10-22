"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  Building2,
} from "lucide-react";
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
  { name: "Empresas & Plantas", href: "/empresas", icon: Building2 },
  { name: "Usuários e Acessos", href: "/usuarios", icon: Users },
  { name: "Configurações", href: "/configuracoes", icon: Settings },
  { name: "Ajuda", href: "/ajuda", icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { isMobileOpen, closeMobileSidebar } = useSidebar();
  const [isHovered, setIsHovered] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
      {/* Sidebar Desktop com Hover Inteligente (CSS + React State) */}
      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "group/sidebar hidden flex-col bg-carvao border-r border-madeira lg:flex fixed inset-y-0 left-0 z-50 transition-[width,box-shadow] duration-300 ease-in-out select-none",
          isHovered 
            ? "w-[260px] shadow-2xl" 
            : "w-[80px] hover:w-[260px] shadow-md hover:shadow-2xl"
        )}
      >
        {/* Header / Logo */}
        <div className="flex h-16 shrink-0 items-center border-b border-madeira/50 px-4 transition-all overflow-hidden">
          <Link 
            href="/visao-geral" 
            className="flex items-center gap-3 w-full"
            title="Ir para Visão Geral"
          >
            <Image 
              src="/logo.png" 
              alt="CarvoTrack Logo" 
              width={40}
              height={40}
              className="w-10 h-10 shrink-0 object-contain drop-shadow" 
            />
            <div className={cn(
              "flex flex-col whitespace-nowrap transition-all duration-200",
              isHovered 
                ? "opacity-100 translate-x-0" 
                : "opacity-0 -translate-x-2 group-hover/sidebar:opacity-100 group-hover/sidebar:translate-x-0"
            )}>
              <span className="text-base font-bold tracking-wider text-texto">
                CARVO<span className="text-brasa">TRACK</span>
              </span>
              <span className="text-[9px] text-texto-secundario font-medium tracking-widest uppercase">
                Monitoramento
              </span>
            </div>
          </Link>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 custom-scrollbar flex flex-col gap-5">
          {navGroups.map((group, idx) => (
            <div key={group.title} className="flex flex-col">
              <span className={cn(
                "text-[10px] font-bold text-texto-secundario uppercase tracking-wider px-2 whitespace-nowrap overflow-hidden transition-all duration-200",
                isHovered 
                  ? "opacity-100 mb-2 h-auto" 
                  : "opacity-0 h-0 mb-0 group-hover/sidebar:opacity-100 group-hover/sidebar:mb-2 group-hover/sidebar:h-auto"
              )}>
                {group.title}
              </span>
              {idx !== 0 && (
                <div className={cn(
                  "h-px bg-madeira/50 mx-1 mb-2 transition-all",
                  isHovered 
                    ? "hidden" 
                    : "block group-hover/sidebar:hidden"
                )} />
              )}
              
              <nav className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      title={item.name}
                      className={cn(
                        "flex items-center rounded-lg py-2.5 px-3 text-sm font-medium transition-all group/item relative overflow-hidden",
                        isActive
                          ? "bg-superficie-elevada text-brasa border-l-2 border-brasa font-semibold shadow-sm"
                          : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent"
                      )}
                    >
                      <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-brasa" : "text-texto-secundario group-item-hover:text-texto")} />
                      
                      <span className={cn(
                        "ml-3 whitespace-nowrap overflow-hidden transition-all duration-200",
                        isHovered 
                          ? "opacity-100 max-w-[180px]" 
                          : "opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[180px]"
                      )}>
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}

          <div className="h-px bg-madeira/50 mx-1" />

          <nav className="flex flex-col gap-1">
            {secondaryNav.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  title={item.name}
                  className={cn(
                    "flex items-center rounded-lg py-2.5 px-3 text-sm font-medium transition-all group/item overflow-hidden",
                    isActive
                      ? "bg-superficie-elevada text-brasa border-l-2 border-brasa font-semibold"
                      : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent"
                  )}
                >
                  <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-brasa" : "text-texto-secundario group-item-hover:text-texto")} />
                  <span className={cn(
                    "ml-3 whitespace-nowrap overflow-hidden transition-all duration-200",
                    isHovered 
                      ? "opacity-100 max-w-[180px]" 
                      : "opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[180px]"
                  )}>
                    {item.name}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer / Profile */}
        <div className="p-3 mt-auto border-t border-madeira/50 flex flex-col gap-2 shrink-0 overflow-hidden">
          <Link
            href="/perfil"
            title="Perfil do Usuário"
            className="flex items-center gap-3 rounded-xl bg-superficie p-2 hover:bg-superficie-elevada transition-colors border border-madeira/50 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30 text-xs overflow-hidden">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user?.avatarInitials ?? "CT"
              )}
            </div>
            <div className={cn(
              "flex flex-1 flex-col items-start text-left overflow-hidden whitespace-nowrap transition-all duration-200",
              isHovered 
                ? "opacity-100 max-w-[160px]" 
                : "opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[160px]"
            )}>
              <span className="text-xs font-semibold text-texto truncate w-full">{user?.name ?? "Usuário"}</span>
              <span className="text-[10px] text-texto-secundario truncate w-full">
                {user ? USER_ROLE_LABELS[user.role] : ""}
              </span>
            </div>
          </Link>
          
          <button
            type="button"
            onClick={handleLogout}
            title="Sair da conta"
            className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium text-texto-secundario hover:text-red-400 hover:bg-red-500/10 transition-colors w-full overflow-hidden"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className={cn(
              "whitespace-nowrap transition-all duration-200",
              isHovered 
                ? "opacity-100 max-w-[160px]" 
                : "opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[160px]"
            )}>
              Sair da conta
            </span>
          </button>
        </div>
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
            
            {/* Mobile Header */}
            <div className="flex h-16 shrink-0 items-center border-b border-madeira/50 px-5">
              <Link 
                href="/visao-geral" 
                onClick={closeMobileSidebar}
                className="flex items-center gap-3"
              >
                <Image 
                  src="/logo.png" 
                  alt="CarvoTrack Logo" 
                  width={40}
                  height={40}
                  className="w-10 h-10 shrink-0 object-contain drop-shadow" 
                />
                <div className="flex flex-col">
                  <span className="text-base font-bold tracking-wider text-texto">
                    CARVO<span className="text-brasa">TRACK</span>
                  </span>
                  <span className="text-[9px] text-texto-secundario font-medium tracking-widest uppercase">
                    Monitoramento
                  </span>
                </div>
              </Link>
            </div>

            {/* Mobile Nav Links */}
            <div className="flex-1 overflow-y-auto py-5 px-3 custom-scrollbar flex flex-col gap-6">
              {navGroups.map((group) => (
                <div key={group.title} className="flex flex-col">
                  <span className="text-[10px] font-bold text-texto-secundario uppercase tracking-wider mb-2 px-3">
                    {group.title}
                  </span>
                  <nav className="flex flex-col gap-1">
                    {group.items.map((item) => {
                      const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={closeMobileSidebar}
                          className={cn(
                            "flex items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium transition-all",
                            isActive
                              ? "bg-superficie-elevada text-brasa border-l-2 border-brasa font-semibold shadow-sm"
                              : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent"
                          )}
                        >
                          <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-brasa" : "text-texto-secundario")} />
                          <span className="flex-1 whitespace-nowrap">{item.name}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              ))}

              <div className="h-px bg-madeira/50 mx-3" />

              <nav className="flex flex-col gap-1">
                {secondaryNav.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={closeMobileSidebar}
                      className={cn(
                        "flex items-center gap-3 rounded-lg py-2.5 px-3 text-sm font-medium transition-all",
                        isActive
                          ? "bg-superficie-elevada text-brasa border-l-2 border-brasa font-semibold"
                          : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent"
                      )}
                    >
                      <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-brasa" : "text-texto-secundario")} />
                      <span className="whitespace-nowrap">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Footer */}
            <div className="p-4 mt-auto border-t border-madeira/50 flex flex-col gap-3">
              <Link
                href="/perfil"
                onClick={closeMobileSidebar}
                className="w-full flex items-center gap-3 rounded-xl bg-superficie p-3 hover:bg-superficie-elevada transition-colors border border-madeira/50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30 overflow-hidden">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user?.avatarInitials ?? "CT"
                  )}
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
            </div>
          </div>
        </div>
      )}
    </>
  );
}
