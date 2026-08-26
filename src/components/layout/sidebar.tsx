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
} from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { USER_ROLE_LABELS } from "@/types/user";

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

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside className="hidden w-[260px] flex-col bg-carvao border-r border-madeira lg:flex fixed inset-y-0 z-50">
      <div className="flex h-16 items-center px-6 border-b border-madeira/50">
        <Logo />
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar flex flex-col gap-6">
        <nav className="flex flex-col gap-1">
          {mainNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all group",
                  isActive
                    ? "bg-superficie-elevada text-brasa border-l-2 border-brasa"
                    : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent"
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                <span className="flex-1">{item.name}</span>
                {!item.implemented && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-ambar/10 text-ambar/70 border border-ambar/20">
                    BETA
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="h-px bg-madeira/50 mx-3" />

        <nav className="flex flex-col gap-1">
          {secondaryNav.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all group",
                  isActive
                    ? "bg-superficie-elevada text-brasa border-l-2 border-brasa"
                    : "text-texto-secundario hover:text-texto hover:bg-superficie/50 border-l-2 border-transparent"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-brasa" : "text-texto-secundario group-hover:text-texto")} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 mt-auto border-t border-madeira/50 flex flex-col gap-2">
        <Link
          href="/perfil"
          className="w-full flex items-center gap-3 rounded-xl bg-superficie p-3 hover:bg-superficie-elevada transition-colors border border-madeira/50"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brasa/20 text-brasa font-bold border border-brasa/30">
            {user?.avatarInitials ?? "CT"}
          </div>
          <div className="flex flex-1 flex-col items-start text-left">
            <span className="text-sm font-semibold text-texto">{user?.name ?? "Usuário"}</span>
            <span className="text-xs text-texto-secundario">
              {user ? USER_ROLE_LABELS[user.role] : ""}
            </span>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-texto-secundario hover:text-red-400 hover:bg-red-500/10 transition-colors w-full"
        >
          <LogOut className="w-4 h-4" />
          Sair da conta
        </button>
      </div>
    </aside>
  );
}
