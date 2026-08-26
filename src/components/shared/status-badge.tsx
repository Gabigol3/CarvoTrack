import { FurnaceStatus, FURNACE_STATUS_COLORS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: FurnaceStatus;
  label: string;
  className?: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, label, className, size = "md" }: StatusBadgeProps) {
  const colorClass = FURNACE_STATUS_COLORS[status];
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className={cn(
        "rounded-full",
        colorClass,
        size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2"
      )} />
      <span className={cn(
        "text-texto-secundario",
        size === "sm" ? "text-xs" : "text-sm font-medium"
      )}>
        {label}
      </span>
    </div>
  );
}
