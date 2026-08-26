"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BarChart3, Flame, Boxes, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const mobileNavItems = [
  { name: "Início", href: "/visao-geral", icon: Home },
  { name: "Fornos", href: "/fornos", icon: Flame },
  { name: "Lotes", href: "/lotes", icon: Boxes },
  { name: "Monitor", href: "/monitoramento", icon: Activity },
  { name: "Produção", href: "/producao", icon: BarChart3 },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex h-16 bg-carvao border-t border-madeira lg:hidden pb-safe">
      {mobileNavItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1",
              isActive ? "text-brasa" : "text-texto-secundario"
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-medium uppercase tracking-wider">{item.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
