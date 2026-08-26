import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export function MetricCard({
  title,
  value,
  subtitle,
  change,
  changeType = "neutral",
  icon: Icon,
  action,
  className,
  children
}: MetricCardProps) {
  return (
    <div className={cn(
      "relative overflow-hidden flex flex-col bg-superficie/80 backdrop-blur-xl rounded-2xl border border-madeira/30 p-5 lg:p-6 shadow-xl hover:border-madeira-clara/50 hover:shadow-[0_8px_30px_rgba(200,107,50,0.1)] transition-all duration-500 group",
      className
    )}>
      {/* Subtle top gradient line for depth */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-madeira-clara/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Soft inner glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {Icon && (
            <div className="p-1.5 rounded-lg bg-superficie-elevada/80 border border-madeira/50 shadow-inner group-hover:border-brasa/30 transition-colors">
              <Icon className="w-4 h-4 text-texto-secundario group-hover:text-brasa transition-colors" />
            </div>
          )}
          <h3 className="text-[11px] lg:text-xs font-semibold uppercase tracking-wider text-texto-secundario">
            {title}
          </h3>
        </div>
        {action && <div className="relative z-20">{action}</div>}
      </div>
      
      <div className="relative z-10 flex flex-col gap-1 mb-4">
        <div className="text-3xl font-extrabold text-texto tracking-tight drop-shadow-sm">{value}</div>
        {(change || subtitle) && (
          <div className="flex items-center gap-2 text-sm mt-1">
            {change && (
              <span className={cn(
                "font-medium px-2 py-0.5 rounded-md text-xs",
                changeType === "positive" ? "bg-verde-ambiental/10 text-verde-ambiental border border-verde-ambiental/20" : 
                changeType === "negative" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-superficie-elevada text-texto-secundario border border-madeira/30"
              )}>
                {change}
              </span>
            )}
            {subtitle && <span className="text-xs text-texto-secundario/80">{subtitle}</span>}
          </div>
        )}
      </div>

      {children && (
        <div className="relative z-10 mt-auto pt-4 border-t border-madeira/20">
          {children}
        </div>
      )}
    </div>
  );
}
