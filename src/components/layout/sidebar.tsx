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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS } from "@/types/user";
import { useSidebar } from "@/contexts/sidebar-context";

const mainNav = [
  { name: "Visão Geral", href: "/visao-geral", icon: Home, implemented: true },
  { name: "Produção", href: "/producao", icon: BarChart3, implemented: true },
  { name: "Rendimento", href: "/rendimento", icon: Percent, implemented: true },
  { name: "Fornos", href: "/fornos", icon: Flame, implemented: true },
  { name: "Lotes", href: "/lotes", icon: Boxes, implemented: true },
  { name: "Monitoramento", href: "/monitoramento", icon: Activity, implemented: true },
  { name: "Mapa", href: "/mapa", icon: Map, implemented: true },
  { name: "Sensores IoT", href: "/sensores", icon: Cpu, implemented: true },
  { name: "Encomendas", href: "/encomendas", icon: ClipboardList, implemented: true },
  { name: "Transporte", href: "/transporte", icon: Truck, implemented: true },
  { name: "Estoques", href: "/estoques", icon: Package, implemented: true },
  { name: "Sustentabilidade", href: "/sustentabilidade", icon: Leaf, implemented: true },
  { name: "Relatórios", href: "/relatorios", icon: FileText, implemented: true },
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
      <div className={cn("flex h-16 items-center border-b border-madeira/50 transition-all overflow-hidden", isCollapsed ? "px-0 justify-center" : "px-6")}>
        <div className={cn("transition-opacity duration-200", isCollapsed ? "w-8 opacity-0" : "w-auto opacity-100")}>
          {!isCollapsed && <Logo />}
        </div>
        {isCollapsed && (
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-brasa/20 border border-brasa/30 text-brasa font-bold">
            C
          </div>
        )}
      </div>

      <div className={cn("flex-1 overflow-y-auto py-6 custom-scrollbar flex flex-col gap-6", isCollapsed ? "px-2" : "px-3")}>
        <nav className="flex flex-col gap-1">
          {mainNav.map((item) => {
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

        <div className={cn("h-px bg-madeira/50", isCollapsed ? "mx-2" : "mx-3")} />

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

      <div className={cn("p-4 mt-auto border-t border-madeira/50 flex flex-col gap-2 relative", isCollapsed ? "items-center" : "")}>
        {/* Botão para Expandir/Recolher Sidebar */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "absolute -right-3 top-[-16px] flex h-6 w-6 items-center justify-center rounded-full bg-superficie-elevada border border-madeira/80 text-texto-secundario shadow-md hover:text-brasa hover:border-brasa transition-all z-10"
          )}
          title={isCollapsed ? "Expandir menu" : "Recolher menu"}
        >
          {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>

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
          <div className="flex flex-col gap-4 items-center">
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
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-texto-secundario hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
